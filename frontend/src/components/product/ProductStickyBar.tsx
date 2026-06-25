"use client";

import { useEffect, useRef, useState } from "react";
import { MediaImage } from "@/components/ui/MediaImage";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { useProductPurchase } from "@/components/product/ProductPurchaseContext";
import { ProductQuantityPicker } from "@/components/product/ProductQuantityPicker";
import { formatDisplayPrice } from "@/lib/utils/productUnits";

const STICKY_STACK_HEIGHT = "calc(4.5rem + 1rem)";

type Props = {
  /** Element to observe — when it scrolls out of view, the sticky bar appears */
  observeRef: React.RefObject<HTMLElement | null>;
};

export function ProductStickyBar({ observeRef }: Props) {
  const [visible, setVisible] = useState(false);
  const {
    product,
    quantity,
    setQuantity,
    weightOptionId,
    selectedWeightOption,
    selectWeightOption,
  } = useProductPurchase();
  const barRef = useRef<HTMLDivElement>(null);

  const outOfStock = product.stock <= 0;
  const thumb = product.main_image;

  useEffect(() => {
    const target = observeRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { root: null, threshold: 0, rootMargin: "0px 0px -8px 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [observeRef]);

  useEffect(() => {
    const root = document.documentElement;
    if (visible) {
      root.style.setProperty("--product-sticky-stack", STICKY_STACK_HEIGHT);
      root.classList.add("product-sticky-bar-active");
    } else {
      root.style.setProperty("--product-sticky-stack", "0px");
      root.classList.remove("product-sticky-bar-active");
    }
    return () => {
      root.style.setProperty("--product-sticky-stack", "0px");
      root.classList.remove("product-sticky-bar-active");
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={barRef}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-4">
        {thumb ? (
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-muted sm:h-12 sm:w-12">
            <MediaImage src={thumb} alt={product.title} fill className="object-cover" sizes="48px" />
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium sm:text-sm">{product.title}</p>
          <p className="text-sm font-bold text-primary sm:text-base">
            {formatDisplayPrice(product)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!outOfStock && (
            <ProductQuantityPicker
              product={product}
              quantity={quantity}
              onChange={setQuantity}
              weightOption={selectedWeightOption}
              onWeightOptionChange={selectWeightOption}
              compact
              disabled={outOfStock}
            />
          )}
          <AddToCartButton
            product={product}
            quantity={quantity}
            weightOptionId={weightOptionId}
            className="touch-target whitespace-nowrap rounded-lg bg-primary px-4 py-2.5 text-xs font-medium text-primary-foreground hover:bg-primary-dark disabled:opacity-50 sm:px-5 sm:text-sm"
          />
        </div>
      </div>
    </div>
  );
}

/** Sentinel wrapper — place around the inline add-to-cart block */
export function ProductStickySentinel({
  children,
  sentinelRef,
}: {
  children: React.ReactNode;
  sentinelRef: React.RefObject<HTMLDivElement | null>;
}) {
  return <div ref={sentinelRef}>{children}</div>;
}
