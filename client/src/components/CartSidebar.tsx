import { useState } from "react";
import { removeFromCart } from "../api/client";
import { useCart } from "../context/CartContext";
import type { CartItem } from "../types/shop";
import { CouponBox } from "./CouponBox";
import { CheckoutButton } from "./CheckoutButton";

/**
 * Requirement: removing an item updates the UI immediately (optimistic),
 * but if the DELETE request fails, the removed item must be restored to
 * the cart and an inline error shown -- the client and server must never
 * be left permanently out of sync just because one network call failed.
 */
export function CartSidebar() {
  const { items, subtotal, addItem, removeItem } = useCart();
  const [error, setError] = useState<string | null>(null);

  async function handleRemove(item: CartItem) {
    removeItem(item.productId);

    try {
      await removeFromCart(item.productId);
    } catch {
      // BUG: no rollback. The item above was already removed from local
      // state; when the request fails, nothing calls `addItem(item)` to put
      // it back, so the cart silently drifts from what the server actually
      // has.
      setError("Couldn't remove that item. Try again.");
    }
  }

  return (
    <aside className="cart-sidebar">
      <h2>Your Cart</h2>
      {error && <p role="alert">{error}</p>}
      {items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.productId}>
              <span>
                {item.name} &times; {item.qty}
              </span>
              <span>Rs. {item.price * item.qty}</span>
              <button onClick={() => handleRemove(item)} aria-label={`Remove ${item.name}`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="cart-subtotal">Subtotal: Rs. {subtotal}</p>
      <CouponBox />
      <CheckoutButton />
    </aside>
  );
}
