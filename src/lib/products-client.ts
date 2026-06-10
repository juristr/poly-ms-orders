import { request } from "undici";
import type { Product } from "../types.js";

const PRODUCTS_URL = process.env.PRODUCTS_URL || "http://localhost:3002";

// Fetch a product by id from poly-ms-products.
// Returns null on 404 (unknown product). Throws on other failures.
export async function getProduct(productId: string): Promise<Product | null> {
  const { statusCode, body } = await request(
    `${PRODUCTS_URL}/products/${encodeURIComponent(productId)}`
  );

  if (statusCode === 404) {
    body.dump();
    return null;
  }

  if (statusCode >= 400) {
    body.dump();
    throw new Error(`products service error: ${statusCode}`);
  }

  return (await body.json()) as Product;
}
