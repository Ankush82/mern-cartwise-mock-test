/**
 * Filters the product catalog.
 * - `search` matches `name` case-insensitively; empty/omitted means no filter.
 * - `category` === "all" (or omitted) means no category filtering.
 */
function filterProducts(products, { search = "", category = "all" } = {}) {
  return products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "all" || p.category === category;
    return matchesSearch && matchesCategory;
  });
}

module.exports = { filterProducts };
