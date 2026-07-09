import { useEffect, useState } from "react";
import { fetchProducts } from "../api/client";
import type { Product } from "../types/shop";

interface Params {
  search: string;
  category: string;
  page: number;
  pageSize: number;
}

interface Result {
  items: Product[];
  total: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
}

/**
 * Fetches the product catalog page for the current search/category/page.
 *
 * Requirements:
 * - `loading` must be true only while a request for the CURRENT params is
 *   in flight, and must become false once it settles -- whether it succeeds
 *   or fails.
 * - if a request fails, `error` must be set to a readable message, and
 *   stale `items` from a previous successful call must not be left showing
 *   as if they were still current.
 * - responses must be applied "last request wins": if params change again
 *   before a request resolves, a response for a stale, superseded set of
 *   params must be ignored even if it arrives after the latest one.
 */
export function useProducts({ search, category, page, pageSize }: Params): Result {
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);

    fetchProducts({ search, category, page, pageSize }).then((result) => {
      // BUG: no request-id / AbortController guard here. If an earlier
      // request's response arrives after a later one (e.g. the network is
      // slower for an earlier keystroke's request), it silently overwrites
      // state with stale results -- "older response overwrites newer state".
      setItems(result.items);
      setTotal(result.total);
      setTotalPages(result.totalPages);
      setLoading(false);
    });

    // BUG: no `.catch` handler. A rejected request leaves `loading` stuck
    // at `true` forever and `error` never gets set, so a failed request is
    // silently swallowed while the UI spins indefinitely.
  }, [search, category, page, pageSize]);

  return { items, total, totalPages, loading, error };
}
