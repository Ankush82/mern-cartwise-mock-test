interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

/**
 * Requirements:
 * - Prev is disabled on the first page (page === 1); Next is disabled on
 *   the last page (page === totalPages).
 * - The button for the currently active page has `aria-current="page"` --
 *   and only that button.
 */
export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Prev
      </button>

      {pages.map((p) => (
        <button
          key={p}
          // BUG: off-by-one. This compares `p` against `page - 1`, so the
          // button that gets `aria-current="page"` (and the active style)
          // is always one to the LEFT of the page actually being shown.
          aria-current={p === page - 1 ? "page" : undefined}
          onClick={() => onPageChange(p)}
        >
          {p}
        </button>
      ))}

      {/* BUG: this only disables once `page` has gone PAST `totalPages`,
          so Next stays clickable while already on the last page, letting
          the user request a page beyond the end of the results. */}
      <button disabled={page > totalPages} onClick={() => onPageChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
