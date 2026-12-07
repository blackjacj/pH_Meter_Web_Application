import os, secrets, hashlib, threading
from datetime import datetime, timedelta, timezone
from flask.views import MethodView
from flask_smorest import Blueprint, abort
from passlib.hash import pbkdf2_sha256
from flask_jwt_extended import create_access_token, create_refresh_token, get_jwt_identity, jwt_required, get_jwt

from limiter import limiter, user_or_ip
from db import db
from resources.reading import running
from blocklist import BLOCKLIST
from mailer import send_email
from models import UserModel, TestModel, ReadingModel, PasswordResetModel
from schemas import UserSchema, ForgotPasswordSchema, ResetPasswordSchema, ChangePasswordSchema, DeleteAccountSchema

blp = Blueprint("Users", "users", description="Operations on users")

# USED TO CREATE NEW USERS
@blp.route("/register")
class UserRegister(MethodView):
    decorators = [limiter.limit("10 per hour", key_func=user_or_ip)]
    @blp.arguments(UserSchema)
    def post(self, user_data):
        if UserModel.query.filter(UserModel.email == user_data["email"]).first():
            abort(409, message="A user with that email already exists.")

        user = UserModel(
            email=user_data["email"],
            password=pbkdf2_sha256.hash(user_data["password"])
        )
        db.session.add(user)
        db.session.commit()

        return {"message": "User created successfully."}, 201

# USED TO LOGIN USERS, CREATE AN ACCESS TOKEN AND REFRESH TOKEN
@blp.route("/login")
class UserLogin(MethodView):
    decorators = [limiter.limit("20 per minute", key_func=user_or_ip)]
    @blp.arguments(UserSchema)
    def post(self, user_data):
        user = UserModel.query.filter(
            UserModel.email == user_data["email"]
        ).first()

        if user and pbkdf2_sha256.verify(user_data["password"], user.password):
            access_token = create_access_token(identity=str(user.id), fresh=True)
            refresh_token = create_refresh_token(identity=str(user.id))
            email = user_data["email"]
            return {"access_token": access_token, "refresh_token": refresh_token, "email": email}

        abort(401, message="Invalid credentials.")

# LOGS THE USER OUT, SENDS THEIR TOKEN TO THE BLOCKLIST
@blp.route("/logout")
class UserLogout(MethodView):
    decorators = [limiter.limit("30 per hour", key_func=user_or_ip)]
    @jwt_required()
    def post(self):
        jti = get_jwt()["jti"]
        BLOCKLIST.add(jti)
        return {"message": "Successfully logged out."}

# CHANGE THIS TO CHANGE HOW LONG THE EMAIL SENT TOKEN IS VALID 
RESET_MINUTES = 10

def now_utc():
    return datetime.now(timezone.utc).replace(tzinfo=None)

def hash_token(token):
    return hashlib.sha256(token.encode()).hexdigest()

def send_in_background(to, subject, body):
    def job():
        try:
            send_email(to, subject, body)
        except Exception as e:
            print("Could not send reset email:", e)
    threading.Thread(target=job, daemon=True).start()

# SENDS THE USER AN EMAIL TO RESET THEIR PASSWORD IF FORGOTTEN
@blp.route("/forgot-password")
class ForgotPassword(MethodView):
    decorators = [limiter.limit("5 per hour", key_func=user_or_ip)]
    @blp.arguments(ForgotPasswordSchema)
    def post(self, data):
        user = UserModel.query.filter_by(email=data["email"]).first()

        if user:
            PasswordResetModel.query.filter_by(user_id=user.id).delete()

            token = secrets.token_urlsafe(32)
            db.session.add(PasswordResetModel(user_id=user.id, 
                                              token_hash=hash_token(token),
                                              expires_at=now_utc() + timedelta(minutes=RESET_MINUTES)))
            db.session.commit()

            base = os.getenv("APP_BASE_URL", "http://localhost:4200")
            link = f"{base}/reset-password?token={token}"
            send_in_background(
                user.email,
                "Reset your password",
                f"Use this link to choose a new password:\n\n{link}\n\n"
                f"Expires in {RESET_MINUTES} minutes.\n"
                "If you did not ask for this, you can ignore this email."
            )

        return {"message": "If that email has an account, we sent a reset link."}

# WHERE THE FORGOT PASSWORD EMAIL LINK TAKES YOU, WILL NOT WORK IF TOKEN IS INVALID OR NOT PRESENT IN URL
@blp.route("/reset-password")
class ResetPassword(MethodView):
    decorators = [limiter.limit("10 per hour", key_func=user_or_ip)]
    @blp.arguments(ResetPasswordSchema)
    def post(self, data):
        reset = PasswordResetModel.query.filter_by(
            token_hash=hash_token(data["token"])
        ).first()

        if reset is None:
            abort(400, message="This reset link is invalid or has expired.")

        if reset.expires_at < now_utc():
            db.session.delete(reset)
            db.session.commit()
            abort(400, message="This reset link is invalid or has expired.")

        user = db.session.get(UserModel, reset.user_id)
        user.password = pbkdf2_sha256.hash(data["password"])
        db.session.delete(reset)
        db.session.commit()
        return {"message": "Password updated. You can log in now."}

# CHANGE PASSWORD VIA THE WEB APPLICAITON
@blp.route("/account/password")
class ChangePassword(MethodView):
    decorators = [limiter.limit("10 per hour", key_func=user_or_ip)]
    @jwt_required()
    @blp.arguments(ChangePasswordSchema)
    def put(self, data):
        user = db.session.get(UserModel, int(get_jwt_identity()))
        if user is None:
            abort(401, message="Account not found.")

        if not pbkdf2_sha256.verify(data["current_password"], user.password):
            abort(400, message="Current password is incorrect.")

        user.password = pbkdf2_sha256.hash(data["new_password"])
        db.session.commit()
        return {"message": "Password updated."}

# ALLOWS USERS TO DELETE THEIR OWN ACCOUNTS
@blp.route("/account")
class Account(MethodView):
    @jwt_required()
    @blp.arguments(DeleteAccountSchema)
    def delete(self, data):
        user = db.session.get(UserModel, int(get_jwt_identity()))
        if user is None:
            abort(401, message="Account not found.")
        if not pbkdf2_sha256.verify(data["password"], user.password):
            abort(400, message="Password is incorrect.")

        test_ids = [t.id for t in TestModel.query.filter_by(user_id=user.id)]

        # stop any test that is still running
        for test_id in test_ids:
            if test_id in running:
                running[test_id].set()

        # delete readings first, then tests, then the rest
        if test_ids:
            ReadingModel.query.filter(
                ReadingModel.test_id.in_(test_ids)
            ).delete(synchronize_session=False)
            TestModel.query.filter(
                TestModel.id.in_(test_ids)
            ).delete(synchronize_session=False)

        PasswordResetModel.query.filter_by(user_id=user.id).delete()
        db.session.delete(user)
        db.session.commit()
        return {"message": "Account deleted."}