import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductCard } from "../components/ProductCard";
import { CartProvider, useCart } from "../context/CartContext";
import { addToCart, addToWishlist, removeFromWishlist } from "../api/client";
import type { Product } from "../types/shop";

vi.mock("../api/client", () => ({
  addToCart: vi.fn(),
  addToWishlist: vi.fn(),
  removeFromWishlist: vi.fn(),
}));

const product: Product = {
  id: "p1",
  name: "Wireless Earbuds",
  category: "electronics",
  price: 2499,
  rating: 4.3,
  stock: 14,
};

function CartQtyProbe() {
  const { items } = useCart();
  const qty = items.find((i) => i.productId === "p1")?.qty ?? 0;
  return <p data-testid="qty">{qty}</p>;
}

function renderCard() {
  return render(
    <CartProvider>
      <ProductCard product={product} isWishlisted={false} />
      <CartQtyProbe />
    </CartProvider>,
  );
}

describe("ProductCard: Add to Cart", () => {
  beforeEach(() => {
    vi.mocked(addToCart).mockReset();
    vi.mocked(addToWishlist).mockReset().mockResolvedValue([]);
    vi.mocked(removeFromWishlist).mockReset().mockResolvedValue([]);
  });

  it("optimistically adds exactly one unit for a single click", async () => {
    vi.mocked(addToCart).mockResolvedValue([]);
    const user = userEvent.setup();
    renderCard();

    await user.click(screen.getByRole("button", { name: "Add to Cart" }));
    expect(screen.getByTestId("qty")).toHaveTextContent("1");
  });

  it("does not double-add when clicked twice before the request resolves", async () => {
    let resolveRequest: (value: unknown) => void = () => {};
    vi.mocked(addToCart).mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    const user = userEvent.setup();
    renderCard();

    const button = screen.getByRole("button", { name: "Add to Cart" });
    await user.click(button);
    await user.click(button);

    resolveRequest([]);
    await waitFor(() => expect(addToCart).toHaveBeenCalled());

    expect(screen.getByTestId("qty")).toHaveTextContent("1");
  });

  it("rolls back the optimistic add when the request fails", async () => {
    vi.mocked(addToCart).mockRejectedValue(new Error("out of stock"));
    const user = userEvent.setup();
    renderCard();

    await user.click(screen.getByRole("button", { name: "Add to Cart" }));

    await waitFor(() => expect(screen.getByTestId("qty")).toHaveTextContent("0"));
  });
});
