import logging

logger = logging.getLogger(__name__)


def send_password_reset_email(*, email: str, code: str) -> None:
    logger.info("[EMAIL MOCK] password reset to %s: %s", email, code)
