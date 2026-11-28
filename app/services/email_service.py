import os
import smtplib

from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()

SMTP_EMAIL = os.getenv("SMTP_EMAIL")
SMTP_PASSWORD = (os.getenv("SMTP_PASSWORD") or "").replace(" ", "")
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))


def send_verification_email(recipient_email: str, otp: str):
    if not SMTP_EMAIL or not SMTP_PASSWORD:
        raise ValueError("SMTP credentials are missing")

    message = EmailMessage()

    message["Subject"] = "Verify Your Email Address"
    message["From"] = SMTP_EMAIL
    message["To"] = recipient_email

    message.set_content(
        f"""
            Hello,

            Thank you for registering!

            Your email verification OTP is:

            {otp}

            This OTP is valid for 10 minutes.

            If you did not request this verification, please ignore this email.

            Regards,
            AI Image Generation Team
            """
    )

    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_EMAIL,SMTP_PASSWORD)
            server.send_message(message)

    except smtplib.SMTPException as exc:
        raise RuntimeError(f"Failed to send verification email: {exc}") from exc
