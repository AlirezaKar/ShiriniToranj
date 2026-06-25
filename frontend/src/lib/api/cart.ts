import { endpoints } from "@/lib/constants/endpoints";
import { apiFetchAuth } from "@/lib/api/client";
import type { Cart } from "@/types/api";

export async function fetchCart(token: string): Promise<Cart> {
  return apiFetchAuth<Cart>(endpoints.cart, token);
}

export async function addCartItem(
  token: string,
  productId: number,
  quantity = 1,
  weightOptionId?: number | null,
): Promise<Cart> {
  const payload: Record<string, number> = { product_id: productId, quantity };
  if (weightOptionId != null) payload.weight_option_id = weightOptionId;
  return apiFetchAuth<Cart>(endpoints.cartItems, token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateCartItem(
  token: string,
  itemId: number,
  quantity: number,
): Promise<Cart> {
  return apiFetchAuth<Cart>(endpoints.cartItem(itemId), token, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export async function removeCartItem(token: string, itemId: number): Promise<Cart> {
  return apiFetchAuth<Cart>(endpoints.cartItemRemove(itemId), token, {
    method: "DELETE",
  });
}

export async function mergeGuestCart(
  token: string,
  items: { product_id: number; quantity: number; weight_option_id?: number | null }[],
): Promise<Cart> {
  return apiFetchAuth<Cart>(endpoints.cartMerge, token, {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}
