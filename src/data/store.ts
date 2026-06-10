import type { Cart, Order } from "../types.js";

// In-memory state. Resets on restart.
export const carts = new Map<string, Cart>();
export const orders: Order[] = [];

export function getOrCreateCart(cartId: string): Cart {
  let cart = carts.get(cartId);
  if (!cart) {
    cart = { cartId, items: [] };
    carts.set(cartId, cart);
  }
  return cart;
}
