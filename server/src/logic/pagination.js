/**
 * Slices `items` into a page. `page` is clamped into [1, totalPages] so an
 * out-of-range page never throws or returns something inconsistent -- it
 * just returns the nearest valid page's data along with the true page number
 * used, so callers can tell when a clamp happened.
 */
function paginate(items, { page = 1, pageSize = 6 } = {}) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const clampedPage = Math.min(Math.max(1, page), totalPages);
  const start = (clampedPage - 1) * pageSize;
  const pageItems = items.slice(start, start + pageSize);
  return { items: pageItems, total, page: clampedPage, pageSize, totalPages };
}

module.exports = { paginate };
