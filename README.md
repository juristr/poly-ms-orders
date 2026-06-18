# poly-ms-orders

> **Polygraph session:** [impl-cancel-order](https://snapshot.app.trypolygraph.com/orgs/69d94d95f9de2b9cbf80f6c5/sessions/impl-cancel-order-568d33ca) — cross-repo coordination for the PolyShop services.

PolyShop **orders** service (port `3003`). The consumer hub: it owns guest carts
and checkout, and validates everything by calling the other services over HTTP.

- Cart items are validated against **poly-ms-products** (`PRODUCTS_URL`, default
  `http://localhost:3002`).
- Checkout and order listing verify the user against **poly-ms-auth**
  (`AUTH_URL`, default `http://localhost:3001`) by forwarding the incoming
  `Authorization` header to its `GET /verify`. Tokens are never decoded locally.

State is in-memory (`src/data/store.ts`) and resets on restart.

## Stack

Node 20+, ESM, TypeScript run directly via `tsx` (no build step).
Fastify 5 + `@fastify/sensible` + `close-with-grace` + `undici`.

## Run

```bash
npm install
cp .env.example .env   # optional; defaults work for local dev
npm run dev            # tsx watch (auto-reload)
# or
npm start              # tsx, no watch
```

Server listens on `PORT` (default `3003`), host `0.0.0.0`.

### Dependencies on other services

The cart/checkout flows need **poly-ms-products** (`:3002`) and
**poly-ms-auth** (`:3001`) running. `/health` and `GET /cart` work standalone.

## Endpoints

| Method | Path                       | Auth / Headers                       | Description                                          |
| ------ | -------------------------- | ------------------------------------ | ---------------------------------------------------- |
| GET    | `/health`                  | —                                    | `{ status: "ok" }`                                   |
| GET    | `/cart`                    | `x-cart-id`                          | Current cart (empty if unknown id)                   |
| POST   | `/cart/items`              | `x-cart-id`, body `{productId, qty}` | Add/merge item; validates product + stock            |
| DELETE | `/cart/items/:productId`   | `x-cart-id`                          | Remove item from cart                                |
| POST   | `/checkout`                | `Authorization: Bearer`, `x-cart-id` | Create order from cart, then empty cart (`201`)      |
| GET    | `/orders`                  | `Authorization: Bearer`              | Orders belonging to the verified user                |

### Shapes

Cart returned to clients:

```json
{
  "cartId": "string",
  "items": [{ "productId": "...", "name": "...", "price": 0, "qty": 0, "lineTotal": 0 }],
  "total": 0
}
```

`total` and `lineTotal` are computed server-side. Prices always come from the
products service, never from the client.

Order:

```json
{
  "orderId": "...",
  "userId": "...",
  "items": [{ "productId": "...", "name": "...", "price": 0, "qty": 0, "lineTotal": 0 }],
  "total": 0,
  "status": "confirmed",
  "createdAt": "ISO-8601"
}
```

### Error responses

- `400 { "error": "missing x-cart-id" }` — cart header absent
- `400 { "error": "unknown product" }` — product not found in products service
- `409 { "error": "insufficient stock" }` — requested qty exceeds stock
- `400 { "error": "cart is empty" }` — checkout with an empty cart
- `401 { "error": "unauthorized" }` — missing/invalid token

## Environment

| Var            | Default                  | Description                |
| -------------- | ------------------------ | -------------------------- |
| `PORT`         | `3003`                   | Listen port                |
| `PRODUCTS_URL` | `http://localhost:3002`  | poly-ms-products base URL  |
| `AUTH_URL`     | `http://localhost:3001`  | poly-ms-auth base URL      |
