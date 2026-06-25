"use client";

import { useRef } from "react";
import { ProductAddToCart } from "@/components/product/ProductAddToCart";
import { ProductStickyBar, ProductStickySentinel } from "@/components/product/ProductStickyBar";

export function ProductPurchaseSection() {
  const sentinelRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <ProductStickySentinel sentinelRef={sentinelRef}>
        <ProductAddToCart />
      </ProductStickySentinel>
      <ProductStickyBar observeRef={sentinelRef} />
    </>
  );
}
