"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  useProductPurchaseState,
  type ProductPurchaseState,
} from "@/components/product/ProductQuantityPicker";
import type { ProductListItem } from "@/types/api";

export type ProductPurchaseContextValue = ProductPurchaseState & {
  product: ProductListItem;
};

const ProductPurchaseContext = createContext<ProductPurchaseContextValue | null>(null);

type ProviderProps = {
  product: ProductListItem;
  children: ReactNode;
};

export function ProductPurchaseProvider({ product, children }: ProviderProps) {
  const state = useProductPurchaseState(product);
  return (
    <ProductPurchaseContext.Provider value={{ ...state, product }}>
      {children}
    </ProductPurchaseContext.Provider>
  );
}

export function useProductPurchase(): ProductPurchaseContextValue {
  const state = useContext(ProductPurchaseContext);
  if (!state) {
    throw new Error("useProductPurchase must be used within ProductPurchaseProvider");
  }
  return state;
}
