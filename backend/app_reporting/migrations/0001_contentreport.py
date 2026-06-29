# Generated manually for content reports

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("app_content", "0009_course_allow_video_download_instructor_bio_and_more"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="ContentReport",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "target_type",
                    models.CharField(
                        choices=[("course", "دوره"), ("episode", "جلسه")],
                        max_length=20,
                        verbose_name="نوع",
                    ),
                ),
                (
                    "reason",
                    models.CharField(
                        choices=[
                            ("copyright", "نقض حق نشر"),
                            ("inappropriate", "محتوای نامناسب"),
                            ("broken", "خرابی ویدیو یا فایل"),
                            ("other", "سایر"),
                        ],
                        max_length=40,
                        verbose_name="دلیل",
                    ),
                ),
                ("message", models.TextField(blank=True, verbose_name="توضیح")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="تاریخ")),
                (
                    "course",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="reports",
                        to="app_content.course",
                        verbose_name="دوره",
                    ),
                ),
                (
                    "episode",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="reports",
                        to="app_content.courseepisode",
                        verbose_name="جلسه",
                    ),
                ),
                (
                    "user",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="content_reports",
                        to=settings.AUTH_USER_MODEL,
                        verbose_name="کاربر",
                    ),
                ),
            ],
            options={
                "verbose_name": "گزارش محتوا",
                "verbose_name_plural": "گزارش‌های محتوا",
                "ordering": ["-created_at"],
            },
        ),
    ]
