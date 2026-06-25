import { formatPrice } from "@/lib/utils/formatPrice";
import type { ProductListItem, ProductWeightOption } from "@/types/api";

export type ProductUnitType = "piece" | "weight";

export const WEIGHT_STEP_GRAMS = 250;
export const DEFAULT_WEIGHT_GRAMS = 1000;
export const LOW_STOCK_PIECE_THRESHOLD = 5;
export const LOW_STOCK_WEIGHT_GRAMS = 3000;

export type ProductWithUnits = Pick<
  ProductListItem,
  "unit_type" | "weight_options" | "final_price" | "stock"
>;

export type ProductPricing = Pick<ProductListItem, "price" | "discounted_price" | "is_on_sale">;

export function isProductOnSale(product: ProductPricing): boolean {
  const discounted = product.discounted_price;
  return discounted != null && discounted < product.price;
}

export function isWeightProduct(product: ProductWithUnits): boolean {
  return (product.unit_type ?? "piece") === "weight";
}

export function activeWeightOptions(product: ProductWithUnits): ProductWeightOption[] {
  return product.weight_options ?? [];
}

export function defaultWeightOption(product: ProductWithUnits): ProductWeightOption | null {
  const options = activeWeightOptions(product);
  return options[0] ?? null;
}

export function lineTotalForProduct(product: ProductWithUnits, quantity: number): number {
  if (isWeightProduct(product)) {
    return Math.floor((product.final_price * quantity) / 1000);
  }
  return product.final_price * quantity;
}

export function formatWeightGrams(grams: number): string {
  const kg = grams / 1000;
  if (grams % 1000 === 0) {
    return `${kg.toLocaleString("fa-IR")} کیلو`;
  }
  return `${kg.toLocaleString("fa-IR", { maximumFractionDigits: 2 })} کیلو`;
}

export function formatProductQuantity(
  product: ProductWithUnits,
  quantity: number,
  weightOption?: ProductWeightOption | null,
): string {
  if (isWeightProduct(product)) {
    const base = formatWeightGrams(quantity);
    const option = weightOption ?? defaultWeightOption(product);
    const pieces = option ? estimatedPieces(option, quantity) : null;
    if (pieces != null) {
      return `${base} (${option?.display_label ?? ""} — حدود ${pieces.toLocaleString("fa-IR")} عدد)`;
    }
    return base;
  }
  return `${quantity.toLocaleString("fa-IR")} بسته`;
}

export function getDisplayPrice(product: ProductPricing): number {
  return isProductOnSale(product) ? (product.discounted_price as number) : product.price;
}

export function formatDisplayPrice(product: ProductPricing): string {
  return formatPrice(getDisplayPrice(product));
}

/** Unit price shown in cart and sticky bar — no per-kg suffix. */
export function formatPricePerUnit(product: ProductPricing): string {
  return formatDisplayPrice(product);
}

export function estimatedPieces(option: ProductWeightOption, quantityGrams: number): number | null {
  if (!option.quantity) return null;
  return Math.round((quantityGrams / 1000) * option.quantity);
}

export function estimatedPiecesLabel(
  option: ProductWeightOption,
  quantityGrams: number,
): string | null {
  const pieces = estimatedPieces(option, quantityGrams);
  if (pieces == null) return null;
  return `معادل حدود ${pieces.toLocaleString("fa-IR")} عدد`;
}

export function maxPieceQuantity(stock: number): number {
  return Math.max(1, Math.min(stock, 99));
}

export function maxWeightGrams(stockGrams: number): number {
  if (stockGrams <= 0) return 0;
  return stockGrams;
}

export function clampWeightGrams(value: number, stockGrams: number): number {
  const max = maxWeightGrams(stockGrams);
  if (max <= 0) return WEIGHT_STEP_GRAMS;
  const stepped = Math.round(value / WEIGHT_STEP_GRAMS) * WEIGHT_STEP_GRAMS;
  return Math.min(Math.max(WEIGHT_STEP_GRAMS, stepped), max);
}

export function cartBadgeCount(product: ProductWithUnits, quantity: number): number {
  return isWeightProduct(product) ? 1 : quantity;
}

export function normalizeStockCount(stock: number): number {
  if (!Number.isFinite(stock) || stock <= 0) return 0;
  return Math.floor(stock);
}

export function getProductStockCount(product: ProductWithUnits): number {
  return normalizeStockCount(Number(product.stock));
}

export function getRemainingStock(totalStock: number, quantityReserved: number): number {
  return Math.max(0, normalizeStockCount(totalStock) - Math.max(0, quantityReserved));
}

export function isLowStockAtCount(stock: number, unitType: ProductUnitType): boolean {
  const normalized = normalizeStockCount(stock);
  if (normalized <= 0) return false;
  if (unitType === "weight") {
    return normalized < LOW_STOCK_WEIGHT_GRAMS;
  }
  return normalized < LOW_STOCK_PIECE_THRESHOLD;
}

export function isLowStock(product: ProductWithUnits): boolean {
  return isLowStockAtCount(getProductStockCount(product), product.unit_type ?? "piece");
}

export function formatStockRemainingAtCount(stock: number, unitType: ProductUnitType): string {
  const normalized = normalizeStockCount(stock);
  if (unitType === "weight") {
    return formatWeightGrams(normalized);
  }
  return `${normalized.toLocaleString("fa-IR")} بسته`;
}

export function formatStockRemaining(product: ProductWithUnits): string {
  return formatStockRemainingAtCount(getProductStockCount(product), product.unit_type ?? "piece");
}

export function formatLowStockMessageAtCount(stock: number, unitType: ProductUnitType): string {
  return `تنها ${formatStockRemainingAtCount(stock, unitType)} باقی مانده`;
}

export function formatLowStockMessage(product: ProductWithUnits): string {
  return formatLowStockMessageAtCount(
    getProductStockCount(product),
    product.unit_type ?? "piece",
  );
}

export type StockStatus = {
  totalStock: number;
  remainingStock: number;
  outOfStock: boolean;
  lowStock: boolean;
  lowStockMessage: string | null;
};

/** Derive badge state from inventory and optional reserved quantity (cart picker). */
export function getStockStatus(
  unitType: ProductUnitType,
  totalStock: number,
  quantityReserved = 0,
): StockStatus {
  const normalizedTotal = normalizeStockCount(totalStock);
  const remainingStock = getRemainingStock(normalizedTotal, quantityReserved);
  const outOfStock = normalizedTotal <= 0;
  const lowStock =
    !outOfStock && remainingStock > 0 && isLowStockAtCount(normalizedTotal, unitType);
  const lowStockMessage = lowStock
    ? formatLowStockMessageAtCount(
        quantityReserved > 0 ? remainingStock : normalizedTotal,
        unitType,
      )
    : null;

  return {
    totalStock: normalizedTotal,
    remainingStock,
    outOfStock,
    lowStock,
    lowStockMessage,
  };
}
