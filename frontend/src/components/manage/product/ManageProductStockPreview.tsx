"use client";

import { ProductStockBadge } from "@/components/product/ProductStockBadge";
import { fa } from "@/lib/i18n/fa";
import type { ProductUnitType } from "@/types/api";

type Props = {
  unitType: ProductUnitType;
  stock: number | "";
};

export function ManageProductStockPreview({ unitType, stock }: Props) {
  if (stock === "" || Number.isNaN(Number(stock))) {
    return null;
  }

  const stockValue = unitType === "weight" ? Math.round(Number(stock) * 1000) : Number(stock);

  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4 sm:col-span-3">
      <p className="mb-2 text-xs font-medium text-muted-foreground">
        {fa.manage.forms.stockStatusPreview}
      </p>
      <ProductStockBadge product={{ unit_type: unitType, stock: stockValue }} />
    </div>
  );
}
