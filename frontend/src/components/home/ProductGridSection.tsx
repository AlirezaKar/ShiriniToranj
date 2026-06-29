"use client";

import Link from "next/link";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { CarouselFrame } from "@/components/ui/CarouselFrame";
import { useHorizontalCarousel } from "@/lib/hooks/useHorizontalCarousel";
import { ProductCard } from "@/components/product/ProductCard";
import type { ProductListItem } from "@/types/api";

/** 1 card on very small phones, 2 from xs, 3 from md — aligned with TodaysSalesSection */
const PRODUCT_CARD_SLOT_CLASS =
  "w-[78vw] min-w-0 shrink-0 grow-0 snap-start xs:w-auto xs:basis-[calc(50%-0.5rem)] md:basis-[calc(33.333%-0.667rem)]";

const HOME_PRODUCT_IMAGE_SIZES =
  "(max-width:480px) 78vw, (max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw";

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
              <ProductCard
                product={product}
                priority={index === 0}
                imageSizes={HOME_PRODUCT_IMAGE_SIZES}
                className="h-full"
              />
            </div>
          ))}
        </CarouselFrame>
      )}
    </section>
  );
}
