from marshmallow import Schema, fields, validate, pre_load

class PlainReadingSchema(Schema):
    meter = fields.Int(required=True, validate=validate.Range(min=1, max=12))
    time = fields.Int(required=True, validate=validate.Range(min=0))
    ph_value = fields.Float(required=True, validate=validate.Range(min=0, max=14))
    voltage = fields.Float(required=True, validate=validate.Range(min=0))

class PlainTestSchema(Schema):
    id = fields.Int(dump_only=True)
    name = fields.Str(required=True, validate=validate.Length(min=1, max=80))
    note = fields.Str(allow_none=True, validate=validate.Length(max=500))
    date = fields.DateTime(dump_only=True, format="%Y-%m-%dT%H:%M:%SZ")

class TestUpdateSchema(Schema):
    name = fields.Str(validate=validate.Length(min=1, max=80))
    note = fields.Str(validate=validate.Length(max=500))

class ReadingSchema(PlainReadingSchema):
    test_id = fields.Int(required=True, load_only=True)
    test = fields.Nested(PlainTestSchema, dump_only=True)

class TestSchema(PlainTestSchema):
    readings = fields.List(fields.Nested(PlainReadingSchema()), dump_only=True)

class UserSchema(Schema):
    id = fields.Int(dump_only=True)
    email = fields.Email(required=True, validate=validate.Length(max=254))
    password = fields.Str(required=True, load_only=True, validate=validate.Length(min=8))

    @pre_load
    def clean_email(self, data, **kwargs):
        if isinstance(data, dict) and isinstance(data.get("email"), str):
            data = {**data, "email": data["email"].strip().lower()}
        return data

class ForgotPasswordSchema(Schema):
    email = fields.Email(required=True, validate=validate.Length(max=254))

    @pre_load
    def clean_email(self, data, **kwargs):
        if isinstance(data, dict) and isinstance(data.get("email"), str):
            data = {**data, "email": data["email"].strip().lower()}
        return data

class ResetPasswordSchema(Schema):
    token = fields.Str(required=True)
    password = fields.Str(required=True, validate=validate.Length(min=8))

class ChangePasswordSchema(Schema):
    current_password = fields.Str(required=True)
    new_password = fields.Str(required=True, validate=validate.Length(min=8))

class DeleteAccountSchema(Schema):
    password = fields.Str(required=True)