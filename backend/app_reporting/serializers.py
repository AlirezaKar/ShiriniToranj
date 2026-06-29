from rest_framework import serializers

from app_reporting.models import ContentReport


class ContentReportCreateSerializer(serializers.Serializer):
    reason = serializers.ChoiceField(choices=ContentReport.Reason.choices)
    message = serializers.CharField(required=False, allow_blank=True, max_length=2000)
    episode_slug = serializers.CharField(required=False, allow_blank=True, max_length=280)

    def validate_message(self, value: str) -> str:
        return (value or "").strip()

    def validate_episode_slug(self, value: str) -> str:
        return (value or "").strip()
