from django.conf import settings
from django.db import models
from django.utils.translation import gettext_lazy as _


class ContentReport(models.Model):
    class Target(models.TextChoices):
        COURSE = "course", _("دوره")
        EPISODE = "episode", _("جلسه")

    class Reason(models.TextChoices):
        COPYRIGHT = "copyright", _("نقض حق نشر")
        INAPPROPRIATE = "inappropriate", _("محتوای نامناسب")
        BROKEN = "broken", _("خرابی ویدیو یا فایل")
        OTHER = "other", _("سایر")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name=_("کاربر"),
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="content_reports",
    )
    target_type = models.CharField(_("نوع"), max_length=20, choices=Target.choices)
    course = models.ForeignKey(
        "app_content.Course",
        verbose_name=_("دوره"),
        on_delete=models.CASCADE,
        related_name="reports",
    )
    episode = models.ForeignKey(
        "app_content.CourseEpisode",
        verbose_name=_("جلسه"),
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="reports",
    )
    reason = models.CharField(_("دلیل"), max_length=40, choices=Reason.choices)
    message = models.TextField(_("توضیح"), blank=True)
    created_at = models.DateTimeField(_("تاریخ"), auto_now_add=True)

    class Meta:
        verbose_name = _("گزارش محتوا")
        verbose_name_plural = _("گزارش‌های محتوا")
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.get_target_type_display()} — {self.course.title}"
