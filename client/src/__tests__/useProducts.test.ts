import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useProducts } from "../hooks/useProducts";
import { fetchProducts } from "../api/client";

vi.mock("../api/client", () => ({
  fetchProducts: vi.fn(),
}));

function page(id: string) {
  return {
    items: [{ id, name: id, category: "electronics", price: 10, rating: 4, stock: 5 }],
    total: 1,
    page: 1,
    pageSize: 6,
    totalPages: 1,
  };
}

describe("useProducts", () => {
  beforeEach(() => {
    vi.mocked(fetchProducts).mockReset();
  });

  it("ignores a stale response that resolves after a newer one", async () => {
    let resolveFirst: (value: unknown) => void = () => {};
    let resolveSecond: (value: unknown) => void = () => {};

    vi.mocked(fetchProducts)
      .mockReturnValueOnce(new Promise((resolve) => (resolveFirst = resolve)))
      .mockReturnValueOnce(new Promise((resolve) => (resolveSecond = resolve)));

    const { result, rerender } = renderHook(
      ({ category }) => useProducts({ search: "", category, page: 1, pageSize: 6 }),
      { initialProps: { category: "electronics" } },
    );

    rerender({ category: "apparel" }); // fires the second (newer) request

    // The NEWER request resolves first...
    resolveSecond(page("apparel-item"));
    await waitFor(() => expect(result.current.items[0]?.id).toBe("apparel-item"));

    // ...then the STALE, superseded request resolves after it. Give it a
    // real macrotask tick so a (buggy) unconditional state update from it
    // has a chance to actually land before we assert.
    resolveFirst(page("electronics-item"));
    await new Promise((r) => setTimeout(r, 50));

    // The stale response must be ignored -- the newer one must still win.
    expect(result.current.items[0]?.id).toBe("apparel-item");
  });

  it("clears loading and surfaces an error when the request fails", async () => {
    vi.mocked(fetchProducts).mockRejectedValueOnce(new Error("network down"));

    const { result } = renderHook(() =>
      useProducts({ search: "", category: "all", page: 1, pageSize: 6 }),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("network down");
  });
});
