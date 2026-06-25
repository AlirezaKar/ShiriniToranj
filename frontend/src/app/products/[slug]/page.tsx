import type { Metadata } from "next";
import Link from "next/link";
import { BlogArticleBody } from "@/components/blog/BlogArticleBody";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductDetailInteractive } from "@/components/product/ProductDetailInteractive";
import { ProductPageFrame } from "@/components/product/ProductPageFrame";
import { ProductPurchaseSection } from "@/components/product/ProductPurchaseSection";
import { ProductStockBadgeLive } from "@/components/product/ProductStockBadgeLive";
import { ProductComments } from "@/components/product/ProductComments";
import { SuperuserInstanceActions } from "@/components/manage/SuperuserInstanceActions";
import { ProductImageGallery } from "@/components/product/ProductImageGallery";
import { ProductSidebarBoxes } from "@/components/product/ProductSidebarBoxes";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { formatPrice } from "@/lib/utils/formatPrice";
import {
  activeWeightOptions,
  isProductOnSale,
  isWeightProduct,
} from "@/lib/utils/productUnits";
import { getProductBySlug, getRelatedProducts } from "@/lib/api/server-cache";
import { ApiError } from "@/lib/api/client";
import { buildPageMetadata, truncateDescription } from "@/lib/seo/metadata";
import { JsonLd } from "@/lib/seo/JsonLd";
import { breadcrumbSchema, productSchema } from "@/lib/seo/schemas";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 120;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  try {
    const product = await getProductBySlug(slug);
    const mainImage =
      product.images.find((i) => i.is_main)?.url ?? product.images[0]?.url ?? product.main_image;

    return buildPageMetadata({
      title: product.title,
      description: truncateDescription(product.description),
      path: routes.product(slug),
      image: mainImage,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return buildPageMetadata({
        title: "محصول یافت نشد",
        description: "این محصول در فروشگاه شیرینی‌خانه موجود نیست.",
        path: routes.product(slug),
        index: false,
      });
    }
    if (err instanceof ApiError && (err.status === 408 || err.status === 0)) {
      return buildPageMetadata({
        title: fa.nav.shop,
        description: "فروشگاه آنلاین شیرینی و کیک خانگی — شیرینی‌خانه",
        path: routes.product(slug),
      });
    }
    throw err;
  }
}

function ProductPriceBlock({
  product,
  onSale,
}: {
  product: Awaited<ReturnType<typeof getProductBySlug>>;
  onSale: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 pt-2">
      {onSale ? (
        <>
          <span className="text-muted-foreground line-through">
            {formatPrice(product.price)}
          </span>
          <span className="text-2xl font-bold text-primary">
            {formatPrice(product.discounted_price!)}
          </span>
        </>
      ) : (
        <span className="text-2xl font-bold text-primary">{formatPrice(product.price)}</span>
      )}
    </div>
  );
}

function ProductMetaLines({ product }: { product: Awaited<ReturnType<typeof getProductBySlug>> }) {
  return (
    <>
      {isWeightProduct(product) && activeWeightOptions(product).length > 0 ? (
        <p className="text-sm text-muted-foreground">
          {fa.product.weightOptionsAvailable}:{" "}
          {activeWeightOptions(product)
            .map((option) => option.display_label)
            .join("، ")}
        </p>
      ) : null}
      {!isWeightProduct(product) && product.pieces_per_package ? (
        <p className="text-sm text-muted-foreground">
          {fa.product.piecesPerPackage}:{" "}
          {product.pieces_per_package.toLocaleString("fa-IR")} عدد
        </p>
      ) : null}
    </>
  );
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;

  let product;
  let related: Awaited<ReturnType<typeof getRelatedProducts>> = [];
  try {
    product = await getProductBySlug(slug);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    if (err instanceof ApiError && (err.status === 408 || err.status === 0)) {
      return (
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <h1 className="text-xl font-bold">سرور API در دسترس نیست</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            اتصال به Django برقرار نشد یا زمان پاسخ‌دهی تمام شد. مطمئن شوید API روی پورت ۸۰۰۰
            اجرا است (<code className="text-xs">scripts\django.cmd runserver 8000</code>) و صفحه را
            دوباره بارگذاری کنید.
          </p>
          <Link
            href={routes.products}
            className="mt-6 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            بازگشت به فروشگاه
          </Link>
        </div>
      );
    }
    throw err;
  }

  try {
    related = await getRelatedProducts(slug);
  } catch {
    related = [];
  }

  const onSale = isProductOnSale(product);
  const detailedDescription = (product.detailed_description ?? "").trim();

  return (
    <>
      <JsonLd
        data={[
          productSchema(product),
          breadcrumbSchema([
            { name: "خانه", path: routes.home },
            { name: fa.nav.shop, path: routes.products },
            { name: product.title, path: routes.product(slug) },
          ]),
        ]}
      />

      <div className="py-8">
        <ProductPageFrame size="hero" as="div" className="mb-6">
          <nav className="truncate text-sm text-muted-foreground">
            <Link href={routes.home} className="hover:text-primary">خانه</Link>
            {" / "}
            <Link href={routes.products} className="hover:text-primary">فروشگاه</Link>
            {" / "}
            <span className="text-foreground">{product.title}</span>
          </nav>
        </ProductPageFrame>

        <ProductPageFrame size="hero" as="div" className="mb-8">
          <SuperuserInstanceActions entity="product" slug={slug} title={product.title} />
        </ProductPageFrame>

        {/* 1 — Hero: image, short info, purchase */}
        <ProductPageFrame size="hero" className="pb-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-9">
              <ProductDetailInteractive product={product}>
                <div className="rounded-xl border border-border p-4 sm:p-6">
                  <div className="flex items-start gap-3 lg:hidden">
                    <div className="min-w-0 flex-1">
                      <ProductImageGallery
                        images={product.images}
                        fallbackUrl={product.main_image}
                        title={product.title}
                      />
                    </div>
                    <ProductSidebarBoxes compact className="w-[7.25rem] shrink-0 sm:w-[8.5rem]" />
                  </div>

                  <div className="mt-4 space-y-4 lg:hidden">
                    <h1 className="text-xl font-bold sm:text-2xl">{product.title}</h1>
                    <ProductStockBadgeLive />
                    <div className="text-sm text-muted-foreground [&_.blog-prose]:text-sm [&_.blog-prose]:leading-7">
                      <BlogArticleBody body={product.description} />
                    </div>
                    <ProductPriceBlock product={product} onSale={onSale} />
                    <ProductMetaLines product={product} />
                  </div>

                  <div className="hidden gap-8 lg:grid lg:grid-cols-2">
                    <ProductImageGallery
                      images={product.images}
                      fallbackUrl={product.main_image}
                      title={product.title}
                    />
                    <div className="space-y-4">
                      <h1 className="text-xl font-bold sm:text-2xl">{product.title}</h1>
                      <ProductStockBadgeLive />
                      <div className="text-sm text-muted-foreground [&_.blog-prose]:text-sm [&_.blog-prose]:leading-7">
                        <BlogArticleBody body={product.description} />
                      </div>
                      <ProductPriceBlock product={product} onSale={onSale} />
                      <ProductMetaLines product={product} />
                    </div>
                  </div>
                </div>

                <ProductPurchaseSection />
              </ProductDetailInteractive>
            </div>

            <aside className="hidden lg:col-span-3 lg:block">
              <div className="lg:sticky lg:top-24">
                <ProductSidebarBoxes />
              </div>
            </aside>
          </div>
        </ProductPageFrame>

        {/* 2 — Additional description */}
        {detailedDescription ? (
          <ProductPageFrame size="detail" className="border-t border-border/60 py-10">
            <h2 className="mb-4 text-xl font-bold">{fa.product.additionalInfo}</h2>
            <div className="rounded-xl border border-border p-4 sm:p-6">
              <BlogArticleBody body={detailedDescription} />
            </div>
          </ProductPageFrame>
        ) : null}

        {/* 3 — Related products (full frame width → 4 in one row on desktop) */}
        {related.length > 0 ? (
          <ProductPageFrame size="related" className="border-t border-border/60 py-10">
            <h2 className="mb-6 text-xl font-bold">{fa.product.related}</h2>
            <div className="grid grid-cols-2 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </ProductPageFrame>
        ) : null}

        {/* 4 — Comments */}
        <ProductPageFrame size="comments" className="border-t border-border/60 py-10">
          <ProductComments
            slug={slug}
            productTitle={product.title}
            comments={product.comments}
          />
        </ProductPageFrame>
      </div>
    </>
  );
}
