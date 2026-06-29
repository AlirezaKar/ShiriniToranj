from django.contrib.auth import get_user_model
from rest_framework import serializers

from app_product.serializers import absolute_media_url

User = get_user_model()

ALLOWED_PLATFORMS = {
    "linkedin",
    "instagram",
    "telegram",
    "youtube",
    "twitter",
    "website",
    "aparat",
}


class SocialLinkSerializer(serializers.Serializer):
    platform = serializers.ChoiceField(choices=sorted(ALLOWED_PLATFORMS))
    url = serializers.URLField()


class InstructorBriefSerializer(serializers.ModelSerializer):
    display_name = serializers.CharField(read_only=True)
    avatar = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ("id", "username", "display_name", "biography", "avatar")

    def get_avatar(self, obj: User) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.avatar)


class InstructorPublicSerializer(serializers.ModelSerializer):
    display_name = serializers.CharField(read_only=True)
    avatar = serializers.SerializerMethodField()
    cover_image = serializers.SerializerMethodField()
    course_count = serializers.IntegerField(read_only=True, default=0)
    student_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "first_name",
            "last_name",
            "display_name",
            "biography",
            "avatar",
            "cover_image",
            "social_links",
            "course_count",
            "student_count",
        )

    def get_avatar(self, obj: User) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.avatar)

    def get_cover_image(self, obj: User) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.cover_image)


class InstructorProfileSerializer(serializers.ModelSerializer):
    avatar = serializers.ImageField(required=False, allow_null=True)
    cover_image = serializers.ImageField(required=False, allow_null=True)
    avatar_url = serializers.SerializerMethodField()
    cover_image_url = serializers.SerializerMethodField()
    display_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = (
            "username",
            "first_name",
            "last_name",
            "display_name",
            "biography",
            "social_links",
            "avatar",
            "cover_image",
            "avatar_url",
            "cover_image_url",
        )
        read_only_fields = ("username", "display_name", "avatar_url", "cover_image_url")

    def get_avatar_url(self, obj: User) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.avatar)

    def get_cover_image_url(self, obj: User) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.cover_image)

    def validate_social_links(self, value):
        if value is None:
            return []
        if not isinstance(value, list):
            raise serializers.ValidationError("فرمت شبکه‌های اجتماعی نامعتبر است.")
        cleaned = []
        for item in value:
            ser = SocialLinkSerializer(data=item)
            ser.is_valid(raise_exception=True)
            cleaned.append(ser.validated_data)
        return cleaned


class InstructorUserOptionSerializer(serializers.ModelSerializer):
    display_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = ("id", "username", "display_name")
