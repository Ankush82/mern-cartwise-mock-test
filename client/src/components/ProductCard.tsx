import { useState } from "react";
import { addToCart } from "../api/client";
import { useCart } from "../context/CartContext";
import { WishlistButton } from "./WishlistButton";
import type { Product } from "../types/shop";

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
}

/**
 * Requirements:
 * - A single click adds exactly one optimistic unit to the cart. Clicking
 *   again before the first request resolves must NOT add a second
 *   optimistic unit -- the button should guard against concurrent clicks
 *   for this product.
 * - If the server request fails, the optimistic addition must be rolled
 *   back (and an inline error shown) rather than left in the cart as if it
 *   had succeeded.
 */
export function ProductCard({ product, isWishlisted }: ProductCardProps) {
  const { addItem } = useCart();
  const [error, setError] = useState<string | null>(null);

  async function handleAddToCart() {
    // BUG: no in-flight guard. Two rapid clicks each run this handler to
    // completion independently, so both optimistically add a unit and both
    // fire their own POST /api/cart -- a double-click adds qty 2 instead of 1.
    addItem({ productId: product.id, name: product.name, price: product.price, qty: 1 });

    try {
      await addToCart(product.id, 1);
    } catch (err) {
      // BUG: no rollback. On failure the optimistic unit added above stays
      // in the cart even though the server never persisted it.
      setError((err as Error).message);
    }
  }

  return (
    <div className="product-card">
      <h3>{product.name}</h3>
      <p className="product-meta">
        {product.category} &middot; ★ {product.rating}
      </p>
      <p className="product-price">Rs. {product.price}</p>
      <div className="product-actions">
        <button onClick={handleAddToCart}>Add to Cart</button>
        <WishlistButton productId={product.id} initialWishlisted={isWishlisted} />
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
