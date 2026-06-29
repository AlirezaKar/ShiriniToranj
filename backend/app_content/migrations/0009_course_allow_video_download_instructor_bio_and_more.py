# Generated manually for course enhancements

import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("app_content", "0008_alter_blogcomment_id_alter_blogpost_id_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="course",
            name="allow_video_download",
            field=models.BooleanField(
                default=False,
                help_text="اگر فعال باشد، دانشجویان ثبت‌نام‌شده می‌توانند ویدیوها را دانلود کنند.",
                verbose_name="اجازه دانلود ویدیو",
            ),
        ),
        migrations.AddField(
            model_name="course",
            name="instructor_bio",
            field=models.TextField(blank=True, verbose_name="درباره مدرس"),
        ),
        migrations.AddField(
            model_name="coursefile",
            name="episode",
            field=models.ForeignKey(
                blank=True,
                help_text="خالی = فایل کل دوره؛ در غیر این صورت فقط در همان جلسه نمایش داده می‌شود.",
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                related_name="files",
                to="app_content.courseepisode",
                verbose_name="جلسه",
            ),
        ),
    ]
