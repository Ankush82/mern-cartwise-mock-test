import { useEffect } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CheckoutButton } from "../components/CheckoutButton";
import { CartProvider, useCart } from "../context/CartContext";
import { checkout } from "../api/client";

vi.mock("../api/client", () => ({
  checkout: vi.fn(),
}));

function SeedCart() {
  const { addItem } = useCart();
  useEffect(() => {
    addItem({ productId: "p1", name: "Wireless Earbuds", price: 2499, qty: 1 });
  }, [addItem]);
  return null;
}

describe("CheckoutButton", () => {
  beforeEach(() => {
    vi.mocked(checkout).mockReset();
  });

  it("does not submit a second order from a rapid double-click", async () => {
    let resolveCheckout: (value: unknown) => void = () => {};
    vi.mocked(checkout).mockReturnValue(
      new Promise((resolve) => {
        resolveCheckout = resolve;
      }),
    );

    const user = userEvent.setup();
    render(
      <CartProvider>
        <SeedCart />
        <CheckoutButton />
      </CartProvider>,
    );

    const button = await screen.findByRole("button", { name: "Checkout" });
    await user.click(button);
    await user.click(button);

    resolveCheckout({ orderId: 1, items: [], total: 2499 });
    await waitFor(() => expect(checkout).toHaveBeenCalled());

    expect(checkout).toHaveBeenCalledTimes(1);
  });
});
