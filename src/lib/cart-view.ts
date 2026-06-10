import type { Cart, CartView } from "../types.js";

// Project a stored cart into the client-facing shape with computed totals.
export function toCartView(cart: Cart): CartView {
  const items = cart.items.map((item) => ({
    productId: item.productId,
    name: item.name,
    price: item.price,
    qty: item.qty,
    lineTotal: item.price * item.qty,
  }));
  const total = items.reduce((sum, i) => sum + i.lineTotal, 0);
  return { cartId: cart.cartId, items, total };
}
