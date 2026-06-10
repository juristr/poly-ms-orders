import Fastify, { type FastifyInstance } from "fastify";
import sensible from "@fastify/sensible";
import { cartRoutes } from "./routes/cart.js";
import { orderRoutes } from "./routes/orders.js";

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: true });

  await app.register(sensible);

  app.get("/health", async () => ({ status: "ok" }));

  await app.register(cartRoutes);
  await app.register(orderRoutes);

  return app;
}
