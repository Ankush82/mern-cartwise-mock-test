import { useEffect } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CartSidebar } from "../components/CartSidebar";
import { CartProvider, useCart } from "../context/CartContext";
import { removeFromCart, applyCoupon, checkout } from "../api/client";

vi.mock("../api/client", () => ({
  removeFromCart: vi.fn(),
  applyCoupon: vi.fn(),
  checkout: vi.fn(),
}));

function SeedCart() {
  const { addItem } = useCart();
  useEffect(() => {
    addItem({ productId: "p1", name: "Wireless Earbuds", price: 2499, qty: 1 });
  }, [addItem]);
  return null;
}

function renderSidebar() {
  return render(
    <CartProvider>
      <SeedCart />
      <CartSidebar />
    </CartProvider>,
  );
}

describe("CartSidebar: remove item", () => {
  beforeEach(() => {
    vi.mocked(removeFromCart).mockReset();
    vi.mocked(applyCoupon).mockReset();
    vi.mocked(checkout).mockReset();
  });

  it("removes the item optimistically when the request succeeds", async () => {
    vi.mocked(removeFromCart).mockResolvedValue();
    const user = userEvent.setup();
    renderSidebar();

    await screen.findByText("Wireless Earbuds", { exact: false });
    await user.click(screen.getByRole("button", { name: /Remove Wireless Earbuds/i }));

    await waitFor(() => expect(screen.queryByText("Wireless Earbuds", { exact: false })).not.toBeInTheDocument());
  });

  it("restores the item when the remove request fails", async () => {
    let rejectRequest: (err: Error) => void = () => {};
    vi.mocked(removeFromCart).mockReturnValue(
      new Promise((_resolve, reject) => {
        rejectRequest = reject;
      }),
    );

    const user = userEvent.setup();
    renderSidebar();

    await screen.findByText("Wireless Earbuds", { exact: false });
    await user.click(screen.getByRole("button", { name: /Remove Wireless Earbuds/i }));

    // Optimistic removal happens immediately...
    expect(screen.queryByText("Wireless Earbuds", { exact: false })).not.toBeInTheDocument();

    // ...but must be restored once the failure is known.
    rejectRequest(new Error("server error"));
    await waitFor(() =>
      expect(screen.getByText("Wireless Earbuds", { exact: false })).toBeInTheDocument(),
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
