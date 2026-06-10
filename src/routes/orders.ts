import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { carts, getOrCreateCart, orders } from "../data/store.js";
import { verifyUser } from "../lib/auth-client.js";
import { toCartView } from "../lib/cart-view.js";
import type { Order } from "../types.js";

export async function orderRoutes(app: FastifyInstance): Promise<void> {
  // POST /checkout -> create an order from the cart, then empty the cart.
  app.post("/checkout", async (req, reply) => {
    const user = await verifyUser(req.headers.authorization);
    if (!user) {
      return reply.code(401).send({ error: "unauthorized" });
    }

    const cartId = req.headers["x-cart-id"];
    if (typeof cartId !== "string" || cartId.length === 0) {
      return reply.code(400).send({ error: "missing x-cart-id" });
    }

    const cart = getOrCreateCart(cartId);
    if (cart.items.length === 0) {
      return reply.code(400).send({ error: "cart is empty" });
    }

    const view = toCartView(cart);
    const order: Order = {
      orderId: randomUUID(),
      userId: user.id,
      items: view.items,
      total: view.total,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };
    orders.push(order);

    // Empty the cart after a successful checkout.
    cart.items = [];
    carts.set(cartId, cart);

    return reply.code(201).send(order);
  });

  // GET /orders -> orders belonging to the verified user.
  app.get("/orders", async (req, reply) => {
    const user = await verifyUser(req.headers.authorization);
    if (!user) {
      return reply.code(401).send({ error: "unauthorized" });
    }
    return orders.filter((o) => o.userId === user.id);
  });
}
