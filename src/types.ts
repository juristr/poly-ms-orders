// Canonical Product DTO returned by poly-ms-products.
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  rating: number;
  category: string;
  originalPrice?: number;
  stock: number;
}

// Verified user as returned by poly-ms-auth GET /verify.
export interface VerifiedUser {
  id: string;
  email: string;
  role: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export interface Cart {
  cartId: string;
  items: CartItem[];
}

export interface CartItemView {
  productId: string;
  name: string;
  price: number;
  qty: number;
  lineTotal: number;
}

export interface CartView {
  cartId: string;
  items: CartItemView[];
  total: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  lineTotal: number;
}

export interface Order {
  orderId: string;
  userId: string;
  items: OrderItem[];
  total: number;
  status: "confirmed";
  createdAt: string;
}
