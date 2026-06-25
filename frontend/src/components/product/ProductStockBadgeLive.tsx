"use client";

import { useProductPurchase } from "@/components/product/ProductPurchaseContext";
import { ProductStockBadge } from "@/components/product/ProductStockBadge";

export function ProductStockBadgeLive() {
  const { product, quantity } = useProductPurchase();
  return <ProductStockBadge product={product} quantityReserved={quantity} />;
}
