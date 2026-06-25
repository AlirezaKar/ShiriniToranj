from django.template.loader import render_to_string


def render_order_email(template_base: str, context: dict) -> tuple[str, str, str]:
    subject = render_to_string(f"emails/{template_base}_subject.txt", context).strip()
    text_body = render_to_string(f"emails/{template_base}_body.txt", context)
    html_body = render_to_string(f"emails/{template_base}_body.html", context)
    return subject, text_body, html_body
