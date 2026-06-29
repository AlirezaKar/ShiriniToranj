from __future__ import annotations

from django.contrib.auth.models import AnonymousUser

from app_content.models import Course, CourseEpisode, CourseEnrollment


def user_is_enrolled_in_course(user, course: Course) -> bool:
    if not user or not user.is_authenticated:
        return False
    if user.is_staff or user.is_superuser:
        return True
    return CourseEnrollment.objects.filter(user=user, course=course).exists()


def user_can_watch_episode(user, episode: CourseEpisode) -> bool:
    if episode.is_preview:
        return True
    if user and user.is_authenticated and (user.is_staff or user.is_superuser):
        return True
    return user_is_enrolled_in_course(user, episode.course)


def episode_video_download_url(user, episode: CourseEpisode) -> str | None:
    if not user_can_watch_episode(user, episode):
        return None
    if not episode.course.allow_video_download:
        return None
    return episode.video_url or None
