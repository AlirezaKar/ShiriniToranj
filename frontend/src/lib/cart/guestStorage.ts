import type { ProductListItem } from "@/types/api";
import {
  cartBadgeCount,
  clampWeightGrams,
  isWeightProduct,
  lineTotalForProduct,
} from "@/lib/utils/productUnits";

const STORAGE_KEY = "guest_cart_v2";

export type GuestCartEntry = {
  product_id: number;
  quantity: number;
  weight_option_id: number | null;
  product: ProductListItem;
};

export function readGuestCart(): GuestCartEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GuestCartEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeGuestCart(items: GuestCartEntry[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function clearGuestCart() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

export function guestCartToMergePayload(items: GuestCartEntry[]) {
  return items.map((item) => ({
    product_id: item.product_id,
    quantity: item.quantity,
    weight_option_id: item.weight_option_id,
  }));
}

export function normalizeGuestQuantity(product: ProductListItem, quantity: number): number {
  if (isWeightProduct(product)) {
    return clampWeightGrams(quantity, product.stock);
  }
  return Math.min(Math.max(1, quantity), product.stock);
}

function resolveGuestWeightOption(entry: GuestCartEntry) {
  if (!entry.weight_option_id) return null;
  return entry.product.weight_options?.find((o) => o.id === entry.weight_option_id) ?? null;
}

export function guestEntriesToCartShape(items: GuestCartEntry[]) {
  const lines = items.map((entry) => ({
    id: guestLineId(entry),
    product: entry.product,
    weight_option: resolveGuestWeightOption(entry),
    quantity: entry.quantity,
    line_total: lineTotalForProduct(entry.product, entry.quantity),
  }));
  const item_count = lines.reduce(
    (sum, line) => sum + cartBadgeCount(line.product, line.quantity),
    0,
  );
  const total_price = lines.reduce((sum, line) => sum + line.line_total, 0);
  return { items: lines, item_count, total_price };
}

export function guestLineId(entry: GuestCartEntry): number {
  const optionPart = entry.weight_option_id ?? 0;
  return -(entry.product_id * 10000 + optionPart);
}

export function guestEntryKey(productId: number, weightOptionId: number | null): string {
  return `${productId}:${weightOptionId ?? 0}`;
}
