from django.db import migrations


def forwards(apps, schema_editor):
    User = apps.get_model("app_account", "User")
    Course = apps.get_model("app_content", "Course")
    CourseLesson = apps.get_model("app_content", "CourseLesson")
    CourseEpisode = apps.get_model("app_content", "CourseEpisode")

    superuser = User.objects.filter(is_superuser=True).order_by("id").first()
    if superuser:
        Course.objects.filter(instructor__isnull=True).update(instructor=superuser)

    for course in Course.objects.all():
        lesson = CourseLesson.objects.filter(course=course).order_by("order", "id").first()
        if not lesson:
            lesson = CourseLesson.objects.create(
                course=course,
                title="فصل اول",
                slug="lesson-1",
                order=0,
            )
        CourseEpisode.objects.filter(course=course, lesson__isnull=True).update(lesson=lesson)


def backwards(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ("app_content", "0010_instructor_lessons_quizzes"),
        ("app_account", "0003_instructor_lessons_quizzes"),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
    ]
