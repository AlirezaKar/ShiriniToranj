from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("app_product", "0005_remove_product_pieces_per_kg_productweightoption"),
    ]

    operations = [
        migrations.AddField(
            model_name="product",
            name="pieces_per_package",
            field=models.PositiveIntegerField(
                blank=True,
                help_text="برای محصولات عددی — مثلاً ۱۲ عدد در هر بسته.",
                null=True,
                verbose_name="تعداد داخل بسته",
            ),
        ),
    ]
