from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ("app_product", "0006_product_pieces_per_package"),
    ]

    operations = [
        migrations.RenameField(
            model_name="productweightoption",
            old_name="pieces_per_kg",
            new_name="quantity",
        ),
        migrations.RenameField(
            model_name="productweightoption",
            old_name="order",
            new_name="display_order",
        ),
        migrations.RemoveField(
            model_name="productweightoption",
            name="label",
        ),
    ]
