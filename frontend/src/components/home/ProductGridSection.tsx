"use client";

import Link from "next/link";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { CarouselFrame } from "@/components/ui/CarouselFrame";
import { useHorizontalCarousel } from "@/lib/hooks/useHorizontalCarousel";
import { ProductCard } from "@/components/product/ProductCard";
import type { ProductListItem } from "@/types/api";

/** Same cell width as TodaysSalesSection: grid-cols-2 gap-4, md:grid-cols-3 */
const PRODUCT_CARD_SLOT_CLASS =
  "min-w-0 shrink-0 grow-0 snap-start basis-[calc(50%-0.5rem)] md:basis-[calc(33.333%-0.667rem)]";

type Props = { products: ProductListItem[] };

export function ProductGridSection({ products }: Props) {
  const {
    trackRef,
    activePage,
    pageCount,
    scrollToPage,
    scrollByPage,
    onTouchStart,
    onTouchEnd,
    trackClassName,
  } = useHorizontalCarousel({
    itemCount: products.length,
    cardSelector: "[data-product-card]",
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-2xl font-bold">{fa.home.allProducts}</h2>
        <Link
          href={routes.products}
          className="text-sm text-primary hover:underline"
        >
          {fa.common.viewAll}
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="text-center text-muted-foreground">محصولی یافت نشد.</p>
      ) : (
        <CarouselFrame
          trackRef={trackRef}
          trackClassName={trackClassName.replace("gap-6", "gap-4")}
          hideArrowsOnMobile
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          activePage={activePage}
          pageCount={pageCount}
          scrollToPage={scrollToPage}
          scrollByPage={scrollByPage}
        >
          {products.map((product, index) => (
            <div
              key={product.id}
              data-product-card
              className={PRODUCT_CARD_SLOT_CLASS}
            >
              <ProductCard product={product} priority={index === 0} className="h-full" />
            </div>
          ))}
        </CarouselFrame>
      )}
    </section>
  );
}
