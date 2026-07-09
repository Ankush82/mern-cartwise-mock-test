import { useState } from "react";
import { SearchBar } from "./SearchBar";
import { Pagination } from "./Pagination";
import { ProductCard } from "./ProductCard";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useProducts } from "../hooks/useProducts";

const CATEGORIES = ["all", "electronics", "apparel", "home", "books"];
const PAGE_SIZE = 6;

interface ProductListProps {
  wishlist: Set<string>;
}

/**
 * Requirement: changing the search query or category filter must reset
 * `page` back to 1. Results narrow (or change entirely) when a filter
 * changes, so whatever page the user was previously on may no longer
 * exist -- staying on it can show an empty page even though matches exist
 * on page 1.
 */
export function ProductList({ wishlist }: ProductListProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebouncedValue(search, 300);

  // BUG: there is no effect here that resets `page` to 1 when
  // `debouncedSearch` or `category` changes -- searching or switching tabs
  // while on page 3+ leaves `page` untouched.

  const { items, totalPages, loading, error } = useProducts({
    search: debouncedSearch,
    category,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <div className="product-list">
      <SearchBar value={search} onChange={setSearch} />

      <div className="category-tabs">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={c === category ? "active" : ""}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && <p role="status">Loading products...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && items.length === 0 && <p>No products found.</p>}

      <div className="product-grid">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} isWishlisted={wishlist.has(product.id)} />
        ))}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
