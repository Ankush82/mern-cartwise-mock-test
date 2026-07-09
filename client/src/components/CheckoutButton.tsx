import { useState } from "react";
import { checkout } from "../api/client";
import { useCart } from "../context/CartContext";

type Status = "idle" | "pending" | "done";

/**
 * Requirement: while a checkout request is in flight, the button must be
 * disabled so a rapid double-click (or double Enter-press) cannot submit
 * two orders for the same cart.
 */
export function CheckoutButton() {
  const { items, subtotal, discount } = useCart();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout() {
    setStatus("pending");
    setError(null);
    try {
      await checkout({ items, discount });
      setStatus("done");
    } catch (err) {
      setError((err as Error).message);
      setStatus("idle");
    }
  }

  return (
    <div className="checkout-box">
      <p className="cart-total">Total: Rs. {Math.max(0, subtotal - discount)}</p>
      {/* BUG: `disabled` only accounts for "done", not "pending" -- the
          button stays clickable for the entire round trip of the first
          request, so a fast double-click fires `handleCheckout` twice and
          submits two orders. */}
      <button disabled={status === "done" || items.length === 0} onClick={handleCheckout}>
        {status === "done" ? "Order placed" : "Checkout"}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
