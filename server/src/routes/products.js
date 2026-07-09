const express = require("express");
const { filterProducts } = require("../logic/filters");
const { paginate } = require("../logic/pagination");
const { fetchProductsAsync } = require("../data/db");

const router = express.Router();

/**
 * GET /api/products?search=&category=&page=&pageSize=
 * Requirement: load the catalog (simulated as async I/O via
 * fetchProductsAsync), then filter and paginate it, responding 200 with
 * { items, total, page, pageSize, totalPages }.
 */
router.get("/", async (req, res) => {
  const { search = "", category = "all", page = 1, pageSize = 6 } = req.query;

  const all = await fetchProductsAsync();

  const filtered = filterProducts(all, { search, category });
  const result = paginate(filtered, { page: Number(page), pageSize: Number(pageSize) });
  res.json(result);
});

module.exports = router;
