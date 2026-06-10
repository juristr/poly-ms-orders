import type { FastifyInstance } from "fastify";
import { carts, getOrCreateCart } from "../data/store.js";
import { getProduct } from "../lib/products-client.js";
import { toCartView } from "../lib/cart-view.js";

interface AddItemBody {
  productId?: string;
  qty?: number;
}

export async function cartRoutes(app: FastifyInstance): Promise<void> {
  // GET /cart -> current cart for x-cart-id (empty if unknown).
  app.get("/cart", async (req, reply) => {
    const cartId = req.headers["x-cart-id"];
    if (typeof cartId !== "string" || cartId.length === 0) {
      return reply.code(400).send({ error: "missing x-cart-id" });
    }
    const cart = carts.get(cartId) ?? { cartId, items: [] };
    return toCartView(cart);
  });

  // POST /cart/items -> add/merge an item, validated against products service.
  app.post<{ Body: AddItemBody }>("/cart/items", async (req, reply) => {
    const cartId = req.headers["x-cart-id"];
    if (typeof cartId !== "string" || cartId.length === 0) {
      return reply.code(400).send({ error: "missing x-cart-id" });
    }

    const { productId, qty } = req.body ?? {};
    if (typeof productId !== "string" || productId.length === 0) {
      return reply.code(400).send({ error: "productId is required" });
    }
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty <= 0) {
      return reply.code(400).send({ error: "qty must be a positive integer" });
    }

    const product = await getProduct(productId);
    if (!product) {
      return reply.code(400).send({ error: "unknown product" });
    }

    const cart = getOrCreateCart(cartId);
    const existing = cart.items.find((i) => i.productId === productId);
    const totalQty = (existing?.qty ?? 0) + qty;

    if (product.stock < totalQty) {
      return reply.code(409).send({ error: "insufficient stock" });
    }

    if (existing) {
      existing.qty = totalQty;
      // Always use the authoritative price from the products service.
      existing.price = product.price;
      existing.name = product.name;
    } else {
      cart.items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        qty,
      });
    }

    return toCartView(cart);
  });

  // DELETE /cart/items/:productId -> remove an item.
  app.delete<{ Params: { productId: string } }>(
    "/cart/items/:productId",
    async (req, reply) => {
      const cartId = req.headers["x-cart-id"];
      if (typeof cartId !== "string" || cartId.length === 0) {
        return reply.code(400).send({ error: "missing x-cart-id" });
      }

      const cart = getOrCreateCart(cartId);
      cart.items = cart.items.filter(
        (i) => i.productId !== req.params.productId
      );
      return toCartView(cart);
    }
  );
}
