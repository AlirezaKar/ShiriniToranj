from rest_framework import serializers

import mimetypes
import os

from app_account.instructor_serializers import InstructorBriefSerializer
from app_content.access import episode_video_download_url, user_can_watch_episode
from app_content.models import (
    BlogComment,
    BlogPost,
    Course,
    CourseEpisode,
    CourseFile,
    CourseLesson,
    CourseQuiz,
    CourseReview,
    QuizAttempt,
    QuizChoice,
    QuizQuestion,
    Tutorial,
)
from app_product.serializers import absolute_media_url


class BlogPostListSerializer(serializers.ModelSerializer):
    thumbnail = serializers.SerializerMethodField()
    comment_count = serializers.IntegerField(read_only=True)
    author_name = serializers.SerializerMethodField()

    class Meta:
        model = BlogPost
        fields = (
            "id",
            "title",
            "slug",
            "excerpt",
            "thumbnail",
            "published_at",
            "comment_count",
            "author_name",
        )

    def get_thumbnail(self, obj: BlogPost) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.thumbnail)

    def get_author_name(self, obj: BlogPost) -> str:
        if obj.author:
            return obj.author.get_full_name() or obj.author.username
        return "Admin"


class BlogCommentSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    is_staff = serializers.SerializerMethodField()
    replies = serializers.SerializerMethodField()

    class Meta:
        model = BlogComment
        fields = (
            "id",
            "user_name",
            "is_staff",
            "text",
            "created_at",
            "replies",
        )

    def get_user_name(self, obj: BlogComment) -> str:
        return obj.user.get_full_name() or obj.user.username

    def get_is_staff(self, obj: BlogComment) -> bool:
        return obj.user.is_staff or obj.user.is_superuser

    def get_replies(self, obj: BlogComment) -> list:
        replies = getattr(obj, "_prefetched_replies", None)
        if replies is None:
            replies = obj.replies.filter(is_approved=True).select_related("user").order_by("created_at")
        return BlogCommentSerializer(replies, many=True, context=self.context).data


class BlogCommentCreateSerializer(serializers.ModelSerializer):
    parent_id = serializers.PrimaryKeyRelatedField(
        queryset=BlogComment.objects.all(),
        source="parent",
        required=False,
        allow_null=True,
        write_only=True,
    )

    class Meta:
        model = BlogComment
        fields = ("text", "parent_id")

    def validate_text(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("متن نظر خیلی کوتاه است.")
        return cleaned

    def validate(self, attrs):
        parent = attrs.get("parent")
        post = self.context["post"]
        if parent and parent.post_id != post.id:
            raise serializers.ValidationError({"parent_id": "نظر والد متعلق به این مقاله نیست."})
        return attrs


class BlogPostDetailSerializer(BlogPostListSerializer):
    body = serializers.CharField(read_only=True)
    comments = BlogCommentSerializer(many=True, read_only=True)

    class Meta(BlogPostListSerializer.Meta):
        fields = BlogPostListSerializer.Meta.fields + ("body", "updated_at", "comments")


class TutorialSerializer(serializers.ModelSerializer):
    thumbnail = serializers.SerializerMethodField()

    class Meta:
        model = Tutorial
        fields = (
            "id",
            "title",
            "slug",
            "description",
            "thumbnail",
            "video_url",
            "duration_minutes",
            "created_at",
        )

    def get_thumbnail(self, obj: Tutorial) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.thumbnail)


class CourseEpisodeSerializer(serializers.ModelSerializer):
    can_watch = serializers.SerializerMethodField()
    video_url = serializers.SerializerMethodField()
    video_download_url = serializers.SerializerMethodField()

    class Meta:
        model = CourseEpisode
        fields = (
            "id",
            "title",
            "slug",
            "order",
            "can_watch",
            "video_url",
            "video_download_url",
            "duration_minutes",
            "is_preview",
            "description",
        )

    def _user(self):
        request = self.context.get("request")
        if not request:
            return None
        return request.user

    def get_can_watch(self, obj: CourseEpisode) -> bool:
        return user_can_watch_episode(self._user(), obj)

    def get_video_url(self, obj: CourseEpisode) -> str | None:
        if not user_can_watch_episode(self._user(), obj):
            return None
        return obj.video_url or None

    def get_video_download_url(self, obj: CourseEpisode) -> str | None:
        return episode_video_download_url(self._user(), obj)


class CourseListSerializer(serializers.ModelSerializer):
    thumbnail = serializers.SerializerMethodField()
    episode_count = serializers.IntegerField(read_only=True)
    lesson_count = serializers.SerializerMethodField()
    total_duration_minutes = serializers.IntegerField(read_only=True)
    level_label = serializers.CharField(source="get_level_display", read_only=True)
    first_episode_slug = serializers.SerializerMethodField()
    is_enrolled = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.IntegerField(read_only=True)
    enrollment_count = serializers.IntegerField(read_only=True)
    instructor = InstructorBriefSerializer(read_only=True)
    instructor_name = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = (
            "id",
            "title",
            "slug",
            "description",
            "instructor",
            "instructor_name",
            "thumbnail",
            "level",
            "level_label",
            "is_free",
            "price",
            "allow_video_download",
            "episode_count",
            "lesson_count",
            "total_duration_minutes",
            "first_episode_slug",
            "is_enrolled",
            "average_rating",
            "review_count",
            "enrollment_count",
            "created_at",
        )

    def get_instructor_name(self, obj: Course) -> str:
        if obj.instructor_id:
            return obj.instructor.display_name
        return "تیم آموزش"

    def get_lesson_count(self, obj: Course) -> int:
        annotated = getattr(obj, "lesson_count", None)
        if annotated is not None:
            return int(annotated)
        return obj.lessons.count()

    def get_average_rating(self, obj: Course) -> float | None:
        avg = getattr(obj, "average_rating", None)
        if avg is None:
            return None
        return round(float(avg), 1)

    def get_thumbnail(self, obj: Course) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.thumbnail)

    def get_first_episode_slug(self, obj: Course) -> str | None:
        annotated = getattr(obj, "first_episode_slug", None)
        if annotated:
            return annotated
        episodes = list(obj.episodes.all())
        if not episodes:
            return None
        episodes.sort(key=lambda ep: (ep.order, ep.id))
        return episodes[0].slug

    def get_is_enrolled(self, obj: Course) -> bool:
        if getattr(obj, "_user_enrolled", None) is not None:
            return bool(obj._user_enrolled)
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return obj.enrollments.filter(user_id=request.user.id).exists()


class CourseLessonSerializer(serializers.ModelSerializer):
    episodes = CourseEpisodeSerializer(many=True, read_only=True)
    has_quiz = serializers.SerializerMethodField()

    class Meta:
        model = CourseLesson
        fields = ("id", "title", "slug", "order", "description", "episodes", "has_quiz")

    def get_has_quiz(self, obj: CourseLesson) -> bool:
        return hasattr(obj, "quiz") and obj.quiz_id is not None


class CourseDetailSerializer(CourseListSerializer):
    lessons = CourseLessonSerializer(many=True, read_only=True)
    reviews = serializers.SerializerMethodField()

    class Meta(CourseListSerializer.Meta):
        fields = CourseListSerializer.Meta.fields + ("lessons", "reviews")

    def get_reviews(self, obj: Course) -> list:
        prefetched = getattr(obj, "_prefetched_reviews", None)
        if prefetched is not None:
            reviews = prefetched[:12]
        else:
            reviews = (
                obj.reviews.filter(is_approved=True)
                .select_related("user")
                .order_by("-created_at")[:12]
            )
        return CourseReviewSerializer(reviews, many=True, context=self.context).data


class CourseReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = CourseReview
        fields = ("id", "rating", "text", "user_name", "is_approved", "created_at")

    def get_user_name(self, obj: CourseReview) -> str:
        return obj.user.get_full_name() or obj.user.username


class CourseReviewCreateSerializer(serializers.Serializer):
    rating = serializers.IntegerField(min_value=1, max_value=5)
    text = serializers.CharField(min_length=3, max_length=2000)

    def validate_text(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("متن نظر خیلی کوتاه است.")
        return cleaned


class QuizChoicePublicSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizChoice
        fields = ("id", "text")


class QuizQuestionPublicSerializer(serializers.ModelSerializer):
    choices = QuizChoicePublicSerializer(many=True, read_only=True)

    class Meta:
        model = QuizQuestion
        fields = ("id", "text", "order", "choices")


class CourseQuizPublicSerializer(serializers.ModelSerializer):
    questions = QuizQuestionPublicSerializer(many=True, read_only=True)

    class Meta:
        model = CourseQuiz
        fields = ("id", "title", "passing_score", "questions")


class QuizAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizAttempt
        fields = ("id", "score", "passed", "submitted_at")


class CourseFileSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()
    filename = serializers.SerializerMethodField()
    content_type = serializers.SerializerMethodField()
    episode_slug = serializers.SerializerMethodField()

    class Meta:
        model = CourseFile
        fields = ("id", "title", "url", "filename", "content_type", "order", "episode_slug", "created_at")

    def get_url(self, obj: CourseFile) -> str | None:
        return absolute_media_url(self.context.get("request"), obj.file)

    def get_filename(self, obj: CourseFile) -> str:
        if obj.original_filename:
            return obj.original_filename
        if obj.file:
            return os.path.basename(obj.file.name)
        return ""

    def get_content_type(self, obj: CourseFile) -> str:
        if not obj.file:
            return "application/octet-stream"
        guessed, _ = mimetypes.guess_type(obj.original_filename or obj.file.name)
        return guessed or "application/octet-stream"

    def get_episode_slug(self, obj: CourseFile) -> str | None:
        if obj.episode_id:
            return obj.episode.slug
        return None
