import { useCallback, useState } from "react";
import { applyCoupon } from "../api/client";
import { useCart } from "../context/CartContext";

/**
 * Requirement: applying a coupon must always send the CURRENT cart
 * subtotal to the server. If the cart changes (items added/removed) after
 * the user has typed a code but before they click "Apply", the discount
 * must be computed against the up-to-date subtotal, not whatever the
 * subtotal happened to be earlier.
 */
export function CouponBox() {
  const { subtotal, setDiscount } = useCart();
  const [code, setCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleApply = useCallback(async () => {
    try {
      const result = await applyCoupon(code, subtotal);
      setDiscount(result.discount);
      setAppliedDiscount(result.discount);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
    // BUG: missing `subtotal` in the dependency array. Once this callback is
    // memoized for a given `code`, it keeps closing over the `subtotal`
    // value from that render -- so if the cart changes afterward without
    // `code` also changing, clicking Apply sends a stale subtotal to the
    // server and the discount doesn't reflect what's actually in the cart.
  }, [code]);

  return (
    <div className="coupon-box">
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="Coupon code"
        aria-label="Coupon code"
      />
      <button onClick={handleApply}>Apply</button>
      {appliedDiscount !== null && <p>Discount applied: -Rs. {appliedDiscount}</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
