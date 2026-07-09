import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WishlistButton } from "../components/WishlistButton";
import { addToWishlist, removeFromWishlist } from "../api/client";

vi.mock("../api/client", () => ({
  addToWishlist: vi.fn(),
  removeFromWishlist: vi.fn(),
}));

describe("WishlistButton", () => {
  beforeEach(() => {
    vi.mocked(addToWishlist).mockReset();
    vi.mocked(removeFromWishlist).mockReset();
  });

  it("optimistically toggles on click", async () => {
    vi.mocked(addToWishlist).mockResolvedValue(["p1"]);
    const user = userEvent.setup();
    render(<WishlistButton productId="p1" initialWishlisted={false} />);

    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("rolls back the optimistic toggle when the request fails", async () => {
    let rejectRequest: (err: Error) => void = () => {};
    vi.mocked(addToWishlist).mockReturnValue(
      new Promise((_resolve, reject) => {
        rejectRequest = reject;
      }),
    );

    const user = userEvent.setup();
    render(<WishlistButton productId="p1" initialWishlisted={false} />);

    const button = screen.getByRole("button");
    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");

    rejectRequest(new Error("network error"));
    await waitFor(() => expect(button).toHaveAttribute("aria-pressed", "false"));
  });
});
