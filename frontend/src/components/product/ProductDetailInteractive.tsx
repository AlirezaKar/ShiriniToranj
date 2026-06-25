"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { fetchProductStock } from "@/lib/api/products";
import { ProductPurchaseProvider } from "@/components/product/ProductPurchaseContext";
import type { ProductDetail } from "@/types/api";

const STOCK_REFRESH_MS = 60_000;

type Props = {
  product: ProductDetail;
  children: ReactNode;
};

function purchaseStateKey(product: ProductDetail): string {
  const optionIds = (product.weight_options ?? []).map((o) => o.id).join(",");
  return `${product.unit_type}:${product.stock}:${optionIds}`;
}

/** Keeps purchase UI in sync with live stock and weight options without re-fetching the full PDP. */
export function ProductDetailInteractive({ product: initialProduct, children }: Props) {
  const [product, setProduct] = useState(initialProduct);
  const lastRefreshRef = useRef(0);

  useEffect(() => {
    setProduct(initialProduct);
  }, [initialProduct]);

  const refreshStock = useCallback(async () => {
    const now = Date.now();
    if (now - lastRefreshRef.current < STOCK_REFRESH_MS) return;
    lastRefreshRef.current = now;

    try {
      const snapshot = await fetchProductStock(initialProduct.slug);
      setProduct((current) => ({
        ...current,
        unit_type: snapshot.unit_type,
        stock: snapshot.stock,
        weight_options: snapshot.weight_options,
      }));
    } catch {
      /* Keep last known product if the API is briefly unavailable */
    }
  }, [initialProduct.slug]);

  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible") {
        void refreshStock();
      }
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refreshStock]);

  return (
    <ProductPurchaseProvider key={purchaseStateKey(product)} product={product}>
      {children}
    </ProductPurchaseProvider>
  );
}
