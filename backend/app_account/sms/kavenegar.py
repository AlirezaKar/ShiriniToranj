"""Kavenegar Verify Lookup — implement when moving off mock SMS."""

from app_account.sms.base import SmsGatewayError


def send_login_otp(*, phone: str, code: str) -> None:
    raise SmsGatewayError(
        "Kavenegar SMS is not configured. Set SMS_GATEWAY_MOCK=true for development."
    )
