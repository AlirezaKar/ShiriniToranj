from django.contrib import admin, messages
from django.utils.translation import gettext_lazy as _

from app_content.models import (
    BlogComment,
    BlogPost,
    Course,
    CourseEnrollment,
    CourseEpisode,
    CourseFile,
    CourseLesson,
    CoursePurchase,
    CourseQuiz,
    CourseReview,
    QuizAttempt,
    QuizChoice,
    QuizQuestion,
    Tutorial,
)


class CourseFileInline(admin.TabularInline):
    model = CourseFile
    extra = 1
    fields = ("title", "file", "episode", "order", "is_active")
    ordering = ("order",)


class CourseEpisodeInline(admin.TabularInline):
    model = CourseEpisode
    extra = 1
    prepopulated_fields = {"slug": ("title",)}
    ordering = ("order",)
    autocomplete_fields = ("lesson",)


class CourseLessonInline(admin.TabularInline):
    model = CourseLesson
    extra = 0
    prepopulated_fields = {"slug": ("title",)}
    ordering = ("order",)


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "slug",
        "instructor",
        "level",
        "is_free",
        "price",
        "allow_video_download",
        "is_published",
    )
    prepopulated_fields = {"slug": ("title",)}
    list_filter = ("is_free", "level", "is_published", "allow_video_download")
    search_fields = ("title", "slug", "instructor__username")
    autocomplete_fields = ("instructor",)
    fieldsets = (
        (None, {"fields": ("title", "slug", "description", "thumbnail", "level", "is_published")}),
        (_("مدرس"), {"fields": ("instructor",)}),
        (_("قیمت و دسترسی"), {"fields": ("is_free", "price", "allow_video_download")}),
    )
    inlines = [CourseLessonInline, CourseFileInline]


@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "is_published", "published_at")
    prepopulated_fields = {"slug": ("title",)}
    search_fields = ("title", "slug")


@admin.action(description=_("تایید نظرات انتخاب‌شده"))
def approve_blog_comments(modeladmin, request, queryset):
    updated = queryset.update(is_approved=True)
    if updated:
        messages.success(request, _("%(count)s نظر تایید شد.") % {"count": updated})


@admin.register(BlogComment)
class BlogCommentAdmin(admin.ModelAdmin):
    list_display = ("post", "user", "parent", "is_approved", "created_at", "text_preview")
    list_filter = ("is_approved",)
    search_fields = ("post__title", "user__username", "text")
    actions = [approve_blog_comments]
    list_editable = ("is_approved",)

    @admin.display(description=_("متن"))
    def text_preview(self, obj: BlogComment) -> str:
        return obj.text[:60] + ("…" if len(obj.text) > 60 else "")


@admin.register(CourseLesson)
class CourseLessonAdmin(admin.ModelAdmin):
    list_display = ("course", "title", "slug", "order")
    prepopulated_fields = {"slug": ("title",)}
    search_fields = ("course__title", "title")
    inlines = [CourseEpisodeInline]


@admin.register(CourseFile)
class CourseFileAdmin(admin.ModelAdmin):
    list_display = ("course", "episode", "title", "original_filename", "order", "is_active", "created_at")
    list_filter = ("is_active",)
    search_fields = ("course__title", "title", "original_filename")
    autocomplete_fields = ("course", "episode")


@admin.register(CourseEpisode)
class CourseEpisodeAdmin(admin.ModelAdmin):
    list_display = ("course", "lesson", "title", "slug", "order", "duration_minutes", "is_preview")
    list_filter = ("is_preview",)
    prepopulated_fields = {"slug": ("title",)}
    search_fields = ("course__title", "title")
    autocomplete_fields = ("lesson",)


@admin.register(CourseQuiz)
class CourseQuizAdmin(admin.ModelAdmin):
    list_display = ("lesson", "title", "passing_score")
    search_fields = ("lesson__title", "lesson__course__title")


@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = ("user", "quiz", "score", "passed", "submitted_at")
    list_filter = ("passed",)


@admin.action(description=_("تایید نظرات دوره انتخاب‌شده"))
def approve_course_reviews(modeladmin, request, queryset):
    updated = queryset.update(is_approved=True)
    if updated:
        messages.success(request, _("%(count)s نظر تایید شد.") % {"count": updated})


@admin.register(CourseReview)
class CourseReviewAdmin(admin.ModelAdmin):
    list_display = ("course", "user", "rating", "is_approved", "created_at", "text_preview")
    list_filter = ("is_approved", "rating")
    search_fields = ("course__title", "user__username", "text")
    actions = [approve_course_reviews]
    list_editable = ("is_approved",)

    @admin.display(description=_("متن"))
    def text_preview(self, obj: CourseReview) -> str:
        return obj.text[:60] + ("…" if len(obj.text) > 60 else "")


@admin.register(CourseEnrollment)
class CourseEnrollmentAdmin(admin.ModelAdmin):
    list_display = ("user", "course", "price_paid", "enrolled_at")
    list_filter = ("enrolled_at",)
    search_fields = ("user__username", "course__title")


@admin.register(CoursePurchase)
class CoursePurchaseAdmin(admin.ModelAdmin):
    list_display = ("user", "course", "amount", "status", "reference_code", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("user__username", "course__title", "authority", "reference_code")
    readonly_fields = ("user", "course", "amount", "authority", "reference_code", "enrollment", "created_at", "updated_at")


@admin.register(Tutorial)
class TutorialAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "duration_minutes", "is_published")
    prepopulated_fields = {"slug": ("title",)}
    list_filter = ("is_published",)
