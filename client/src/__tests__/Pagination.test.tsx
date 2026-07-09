import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "../components/Pagination";

describe("Pagination", () => {
  it("disables Prev on the first page and enables Next", () => {
    render(<Pagination page={1} totalPages={5} onPageChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Prev" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
  });

  it("disables Next on the last page and enables Prev", () => {
    render(<Pagination page={5} totalPages={5} onPageChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Prev" })).toBeEnabled();
  });

  it("marks the button matching the current page as active, and only that one", () => {
    render(<Pagination page={3} totalPages={5} onPageChange={vi.fn()} />);
    const active = screen.getByRole("button", { name: "3" });
    expect(active).toHaveAttribute("aria-current", "page");

    for (const label of ["1", "2", "4", "5"]) {
      expect(screen.getByRole("button", { name: label })).not.toHaveAttribute("aria-current");
    }
  });

  it("calls onPageChange with the clicked page number", async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();
    render(<Pagination page={1} totalPages={5} onPageChange={onPageChange} />);

    await user.click(screen.getByRole("button", { name: "4" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });
});
