import os
import smtplib
from email.message import EmailMessage

def send_email(to, subject, body):
    sender = os.getenv("MAIL_ADDRESS")
    password = os.getenv("MAIL_APP_PASSWORD")
    if not sender or not password:
        raise RuntimeError("Email settings are missing in .env")

    msg = EmailMessage()
    msg["From"] = sender
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(body)

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(sender, password)
        server.send_message(msg)