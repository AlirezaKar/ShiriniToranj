from pathlib import Path

from django.core.files import File
from app_product.models import Category, Product, ProductImage

assets = Path("../.github/readme-capture")
categories = {
    "cake": Category.objects.create(name="کیک", slug="demo-cakes", order=1),
    "pastry": Category.objects.create(name="شیرینی", slug="demo-pastries", order=2),
}
items = [
    ("pistachio", "cake", "کیک پسته و گل محمدی", "Pistachio rose cake", 680000,
     "کیک پسته با خامه سبک، پسته خردشده و گل محمدی. اندازهٔ نمونه برای یک دورهمی کوچک."),
    ("cookies", "pastry", "شیرینی نخودچی", "Chickpea cookies", 230000,
     "شیرینی نخودچی با عطر هل و پستهٔ خردشده. یک بستهٔ نمونه برای پذیرایی."),
    ("saffron", "pastry", "باقلوا زعفرانی", "Saffron baklava", 310000,
     "باقلوای لایه‌لایه با بادام و عطر زعفران. قیمت و موجودی برای نمایش فروشگاه است."),
]
for slug, category, title, english, price, description in items:
    product = Product.objects.create(
        title=title, en_title=english, slug=slug, category=categories[category],
        description=description, unit_type=Product.UnitType.PIECE, price=price, stock=24,
    )
    with (assets / f"{slug}.jpg").open("rb") as source:
        image = ProductImage(product=product, is_main=True, alt_text=title)
        image.image.save(f"{slug}.jpg", File(source), save=True)
