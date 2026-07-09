import { useState } from "react";
import { addToWishlist, removeFromWishlist } from "../api/client";

interface WishlistButtonProps {
  productId: string;
  initialWishlisted: boolean;
}

/**
 * Requirements:
 * - Clicking flips the heart immediately (optimistic), before the network
 *   call settles.
 * - If the underlying add/remove request fails, the toggle must be rolled
 *   back so the button never claims a wishlist state that was never
 *   actually persisted on the server.
 */
export function WishlistButton({ productId, initialWishlisted }: WishlistButtonProps) {
  const [wishlisted, setWishlisted] = useState(initialWishlisted);

  function handleClick() {
    const next = !wishlisted;
    setWishlisted(next);

    // BUG: these calls are fire-and-forget -- the returned promise is never
    // awaited or given a `.catch`. If the request fails, nothing rolls the
    // optimistic `setWishlisted(next)` above back, so the heart stays wrong
    // forever (and a reload would reveal it was never really saved).
    if (next) {
      addToWishlist(productId);
    } else {
      removeFromWishlist(productId);
    }
  }

  return (
    <button
      className="wishlist-button"
      aria-pressed={wishlisted}
      onClick={handleClick}
    >
      {wishlisted ? "♥ Wishlisted" : "♡ Wishlist"}
    </button>
  );
}
