from django import forms
from django.contrib import admin, messages
from django.core.exceptions import ValidationError
from django.forms.models import BaseInlineFormSet
from django.utils.translation import gettext_lazy as _

from app_product.models import Category, Comment, Product, ProductImage, ProductWeightOption


class ProductImageInlineFormSet(BaseInlineFormSet):
    def clean(self):
        super().clean()
        main_count = sum(
            1
            for form in self.forms
            if form.cleaned_data
            and not form.cleaned_data.get("DELETE")
            and form.cleaned_data.get("is_main")
        )
        if main_count > 1:
            raise ValidationError(
                "هر محصول فقط یک تصویر اصلی می‌تواند داشته باشد."
            )


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    formset = ProductImageInlineFormSet
    extra = 1
    fields = ("image", "alt_text", "order", "is_main")


class ProductWeightOptionInline(admin.TabularInline):
    model = ProductWeightOption
    extra = 1
    fields = ("quantity", "display_order", "is_active")
    verbose_name = _("گزینه وزنی")
    verbose_name_plural = _("گزینه‌های وزنی (تعداد در هر کیلو)")


class ProductAdminForm(forms.ModelForm):
    stock_kg = forms.DecimalField(
        label=_("موجودی (کیلوگرم)"),
        required=False,
        min_value=0,
        decimal_places=2,
        max_digits=8,
        help_text=_("مضرب ۰.۲۵ کیلو."),
    )

    class Meta:
        model = Product
        fields = "__all__"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self._resolved_unit_type() == Product.UnitType.WEIGHT:
            self.fields["stock"].widget = forms.HiddenInput()
            self.fields["stock"].required = False
            if self.instance.pk:
                self.fields["stock_kg"].initial = self.instance.stock / 1000
        else:
            del self.fields["stock_kg"]

    def _resolved_unit_type(self) -> str:
        if self.data:
            return self.data.get("unit_type") or Product.UnitType.PIECE
        if self.instance.pk:
            return self.instance.unit_type
        return self.initial.get("unit_type", Product.UnitType.PIECE)

    def clean(self):
        cleaned = super().clean()
        if cleaned.get("discounted_price") in (None, "", 0):
            cleaned["discounted_price"] = None
        if cleaned.get("unit_type") == Product.UnitType.WEIGHT:
            stock_kg = cleaned.get("stock_kg")
            if stock_kg is None:
                raise ValidationError({"stock_kg": _("موجودی را به کیلوگرم وارد کنید.")})
            cleaned["stock"] = int(round(float(stock_kg) * 1000))
        return cleaned


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "parent", "order", "is_active", "created_at")
    list_filter = ("is_active", "parent")
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}
    ordering = ("order", "name")


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    form = ProductAdminForm
    list_display = (
        "title",
        "category",
        "unit_type",
        "price",
        "discounted_price",
        "stock_display",
        "is_active",
    )
    list_filter = ("is_active", "unit_type", "category")
    search_fields = ("title", "en_title", "slug")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("created_at",)
    inlines = [ProductImageInline, ProductWeightOptionInline]

    def get_fieldsets(self, request, obj=None):
        is_weight = (
            request.POST.get("unit_type") == Product.UnitType.WEIGHT
            if request.method == "POST"
            else bool(obj and obj.is_weight_based)
        )
        stock_fields = (
            ("price", "discounted_price", "stock_kg", "stock")
            if is_weight
            else ("price", "discounted_price", "stock")
        )
        return (
            (
                None,
                {
                    "fields": (
                        "category",
                        "title",
                        "en_title",
                        "slug",
                        "description",
                        "detailed_description",
                    )
                },
            ),
            (
                _("قیمت و موجودی"),
                {
                    "fields": stock_fields,
                    "description": _("برای محصولات وزنی: قیمت هر کیلو و موجودی به کیلوگرم."),
                },
            ),
            (
                _("واحد فروش"),
                {
                    "fields": (
                        ("unit_type", "pieces_per_package")
                        if not is_weight
                        else ("unit_type",)
                    ),
                    "description": _(
                        "برای محصولات عددی: تعداد داخل بسته. "
                        "برای محصولات وزنی: گزینه‌های «تعداد در هر کیلو» را در بخش پایین اضافه کنید."
                    ),
                },
            ),
            (
                _("نمایش"),
                {"fields": ("is_active", "created_at")},
            ),
        )

    @admin.display(description=_("موجودی"))
    def stock_display(self, obj: Product) -> str:
        if obj.is_weight_based:
            kg = obj.stock / 1000
            if obj.stock % 1000 == 0:
                return f"{int(kg)} کیلو"
            return f"{kg:.2f}".rstrip("0").rstrip(".") + " کیلو"
        return str(obj.stock)


@admin.register(ProductWeightOption)
class ProductWeightOptionAdmin(admin.ModelAdmin):
    list_display = ("product", "quantity", "display_order", "is_active")
    list_filter = ("is_active",)
    search_fields = ("product__title",)
    ordering = ("product", "display_order", "id")


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ("product", "alt_text", "order", "is_main")
    list_filter = ("is_main",)
    search_fields = ("product__title", "alt_text")


@admin.action(description=_("تایید نظرات انتخاب‌شده"))
def approve_product_comments(modeladmin, request, queryset):
    updated = queryset.update(is_approved=True)
    if updated:
        messages.success(request, _("%(count)s نظر تایید شد.") % {"count": updated})


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ("product", "user", "parent", "rating", "is_approved", "created_at", "text_preview")
    list_filter = ("is_approved", "rating")
    search_fields = ("product__title", "user__username", "text")
    readonly_fields = ("created_at",)
    actions = [approve_product_comments]
    list_editable = ("is_approved",)

    @admin.display(description=_("متن"))
    def text_preview(self, obj: Comment) -> str:
        return obj.text[:60] + ("…" if len(obj.text) > 60 else "")
