"use client";

import { fa } from "@/lib/i18n/fa";
import { getStockStatus, type ProductWithUnits } from "@/lib/utils/productUnits";
import type { ProductUnitType } from "@/types/api";

type Props = {
  product: Pick<ProductWithUnits, "unit_type" | "stock">;
  /** Override stored stock (e.g. manage form preview in kg→grams). */
  stockOverride?: number;
  /** Quantity selected in the purchase picker — updates the warning message. */
  quantityReserved?: number;
};

export function ProductStockBadge({
  product,
  stockOverride,
  quantityReserved = 0,
}: Props) {
  const unitType = (product.unit_type ?? "piece") as ProductUnitType;
  const totalStock =
    stockOverride !== undefined ? stockOverride : Number(product.stock);
  const { outOfStock, lowStock, lowStockMessage } = getStockStatus(
    unitType,
    totalStock,
    quantityReserved,
  );

  if (outOfStock) {
    return <p className="text-sale">{fa.product.outOfStock}</p>;
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="inline-block rounded bg-accent/15 px-2 py-0.5 text-xs text-accent">
        {fa.product.inStock}
      </span>
      {lowStock && lowStockMessage ? (
        <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
          {lowStockMessage}
        </span>
      ) : null}
    </div>
  );
}
