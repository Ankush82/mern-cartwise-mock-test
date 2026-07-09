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

  async function handleClick() {
    const next = !wishlisted;
    setWishlisted(next);

    try {
      if (next) {
        await addToWishlist(productId);
      } else {
        await removeFromWishlist(productId);
      }
    } catch {
      setWishlisted(!next);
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
