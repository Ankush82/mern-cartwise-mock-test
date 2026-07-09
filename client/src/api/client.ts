import type { CartItem, CouponResult, Order, ProductPage } from "../types/shop";

async function unwrap<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export async function fetchProducts(params: {
  search?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}): Promise<ProductPage> {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.category && params.category !== "all") query.set("category", params.category);
  query.set("page", String(params.page ?? 1));
  query.set("pageSize", String(params.pageSize ?? 6));

  const res = await fetch(`/api/products?${query.toString()}`);
  return unwrap<ProductPage>(res);
}

export async function addToCart(productId: string, qty: number): Promise<CartItem[]> {
  const res = await fetch("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, qty }),
  });
  return unwrap<CartItem[]>(res);
}

export async function removeFromCart(productId: string): Promise<void> {
  const res = await fetch(`/api/cart/${productId}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`Failed to remove ${productId}`);
}

export async function addToWishlist(productId: string): Promise<string[]> {
  const res = await fetch(`/api/wishlist/${productId}`, { method: "POST" });
  return unwrap<string[]>(res);
}

export async function removeFromWishlist(productId: string): Promise<string[]> {
  const res = await fetch(`/api/wishlist/${productId}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`Failed to remove ${productId} from wishlist`);
  return [];
}

export async function applyCoupon(code: string, subtotal: number): Promise<CouponResult> {
  const res = await fetch("/api/coupons/apply", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, subtotal }),
  });
  return unwrap<CouponResult>(res);
}

export async function checkout(payload: { items: CartItem[]; discount: number }): Promise<Order> {
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return unwrap<Order>(res);
}
