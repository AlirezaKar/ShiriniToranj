from django.contrib import admin

from app_reporting.models import ContentReport


@admin.register(ContentReport)
class ContentReportAdmin(admin.ModelAdmin):
    list_display = ("course", "episode", "target_type", "reason", "user", "created_at")
    list_filter = ("target_type", "reason", "created_at")
    search_fields = ("course__title", "episode__title", "user__username", "message")
    readonly_fields = ("user", "target_type", "course", "episode", "reason", "message", "created_at")
