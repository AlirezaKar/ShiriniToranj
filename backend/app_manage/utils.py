import uuid
from io import BytesIO
from pathlib import Path

from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.utils.text import slugify
from PIL import Image

from config.utils.images import WEBP_QUALITY


def unique_slug(model, base: str, *, slug_field: str = "slug", max_length: int = 280) -> str:
    base_slug = slugify(base, allow_unicode=True)[:max_length] or "item"
    slug = base_slug
    counter = 1
    while model.objects.filter(**{slug_field: slug}).exists():
        suffix = f"-{counter}"
        slug = f"{base_slug[: max_length - len(suffix)]}{suffix}"
        counter += 1
    return slug


def save_uploaded_file(
    uploaded_file,
    *,
    subdir: str,
    convert_webp: bool = False,
) -> str:
    """Save file under media/manage/{subdir}/ and return storage-relative path."""
    ext = Path(uploaded_file.name).suffix.lower() or ""

    if convert_webp and ext not in {".webp", ".svg", ".gif"}:
        uploaded_file.open("rb")
        try:
            with Image.open(uploaded_file) as img:
                if img.mode in ("RGBA", "LA", "P"):
                    img = img.convert("RGBA")
                else:
                    img = img.convert("RGB")
                buffer = BytesIO()
                save_format = "WEBP"
                if img.mode == "RGBA":
                    img.save(buffer, format=save_format, quality=WEBP_QUALITY, method=6)
                else:
                    img.save(buffer, format=save_format, quality=WEBP_QUALITY, method=6)
                buffer.seek(0)
                filename = f"{uuid.uuid4().hex}.webp"
                relative_path = f"manage/{subdir}/{filename}"
                return default_storage.save(relative_path, ContentFile(buffer.read()))
        finally:
            uploaded_file.close()

    filename = f"{uuid.uuid4().hex}{ext}"
    relative_path = f"manage/{subdir}/{filename}"
    return default_storage.save(relative_path, uploaded_file)


def absolute_path_url(request, relative_path: str) -> str:
    from app_product.serializers import absolute_media_url

    class _File:
        name = relative_path

        @property
        def url(self):
            return default_storage.url(self.name)

    return absolute_media_url(request, _File()) or ""
