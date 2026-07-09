import { useEffect, useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CouponBox } from "../components/CouponBox";
import { CartProvider, useCart } from "../context/CartContext";
import { applyCoupon } from "../api/client";

vi.mock("../api/client", () => ({
  applyCoupon: vi.fn(),
}));

/** Lets the test add a second item to the cart AFTER the coupon code has
 * already been typed, simulating a user who types a code, keeps shopping,
 * then hits Apply. */
function AddItemLater({ trigger }: { trigger: boolean }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (trigger && !added) {
      addItem({ productId: "p2", name: "Bluetooth Speaker", price: 1500, qty: 1 });
      setAdded(true);
    }
  }, [trigger, added, addItem]);
  return null;
}

describe("CouponBox", () => {
  beforeEach(() => {
    vi.mocked(applyCoupon).mockReset().mockResolvedValue({ code: "SAVE10", discount: 250 });
  });

  it("sends the up-to-date subtotal, even if the cart changed after typing the code", async () => {
    function Harness() {
      const [addSecondItem, setAddSecondItem] = useState(false);
      return (
        <>
          <AddItemLater trigger={addSecondItem} />
          <CouponBox />
          <button onClick={() => setAddSecondItem(true)}>add another item</button>
        </>
      );
    }

    const user = userEvent.setup();
    render(
      <CartProvider>
        <Harness />
      </CartProvider>,
    );

    await user.type(screen.getByLabelText("Coupon code"), "SAVE10");
    await user.click(screen.getByRole("button", { name: "add another item" }));

    await user.click(screen.getByRole("button", { name: "Apply" }));

    await waitFor(() => expect(applyCoupon).toHaveBeenCalled());
    // Subtotal at the time of applying should reflect the item added after
    // the code was typed (1500), not 0.
    expect(applyCoupon).toHaveBeenLastCalledWith("SAVE10", 1500);
  });
});
