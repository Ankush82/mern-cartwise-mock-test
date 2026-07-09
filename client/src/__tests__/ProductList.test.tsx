import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductList } from "../components/ProductList";
import { CartProvider } from "../context/CartContext";
import { fetchProducts } from "../api/client";
import type { Product, ProductPage } from "../types/shop";

vi.mock("../api/client", () => ({
  fetchProducts: vi.fn(),
  addToCart: vi.fn().mockResolvedValue([]),
  addToWishlist: vi.fn().mockResolvedValue([]),
  removeFromWishlist: vi.fn().mockResolvedValue([]),
}));

function renderProductList() {
  return render(
    <CartProvider>
      <ProductList wishlist={new Set()} />
    </CartProvider>,
  );
}

function makeItems(prefix: string, count: number): Product[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}-${i}`,
    name: `${prefix} product ${i}`,
    category: prefix,
    price: 100,
    rating: 4,
    stock: 10,
  }));
}

describe("ProductList: pagination synchronization", () => {
  beforeEach(() => {
    vi.mocked(fetchProducts).mockReset();
    vi.mocked(fetchProducts).mockImplementation(
      async ({ category }): Promise<ProductPage> => {
        if (category === "apparel") {
          return { items: makeItems("apparel", 2), total: 2, page: 1, pageSize: 6, totalPages: 1 };
        }
        return { items: makeItems("all", 6), total: 18, page: 1, pageSize: 6, totalPages: 3 };
      },
    );
  });

  it("resets to page 1 when the category filter changes", async () => {
    const user = userEvent.setup();
    renderProductList();

    await waitFor(() => expect(fetchProducts).toHaveBeenCalled());

    await user.click(await screen.findByRole("button", { name: "3" }));
    await waitFor(() =>
      expect(fetchProducts).toHaveBeenLastCalledWith(expect.objectContaining({ page: 3 })),
    );

    await user.click(screen.getByRole("button", { name: "apparel" }));

    await waitFor(() =>
      expect(fetchProducts).toHaveBeenLastCalledWith(
        expect.objectContaining({ category: "apparel", page: 1 }),
      ),
    );
  });

  it("resets to page 1 when the search query changes", async () => {
    const user = userEvent.setup();
    renderProductList();

    await waitFor(() => expect(fetchProducts).toHaveBeenCalled());

    await user.click(await screen.findByRole("button", { name: "3" }));
    await waitFor(() =>
      expect(fetchProducts).toHaveBeenLastCalledWith(expect.objectContaining({ page: 3 })),
    );

    await user.type(screen.getByLabelText("Search products"), "shoe");

    await waitFor(
      () =>
        expect(fetchProducts).toHaveBeenLastCalledWith(
          expect.objectContaining({ search: "shoe", page: 1 }),
        ),
      { timeout: 2000 },
    );
  });
});
