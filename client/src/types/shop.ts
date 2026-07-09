export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  stock: number;
}

export interface ProductPage {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export interface CouponResult {
  code: string;
  discount: number;
}

export interface Order {
  orderId: number;
  items: CartItem[];
  total: number;
}
