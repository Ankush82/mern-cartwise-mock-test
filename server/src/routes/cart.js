const express = require("express");
const { products } = require("../data/products");
const store = require("../data/store");

const router = express.Router();

router.get("/", (req, res) => {
  res.json(store.cart);
});

/**
 * POST /api/cart  { productId, qty }
 * If `productId` already has a line item in the cart, its `qty` is
 * increased by the requested amount instead of adding a duplicate row.
 */
router.post("/", (req, res) => {
  const { productId, qty = 1 } = req.body;
  const product = products.find((p) => p.id === productId);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const existing = store.cart.find((item) => item.productId === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    store.cart.push({ productId, name: product.name, price: product.price, qty });
  }
  res.status(201).json(store.cart);
});

router.delete("/:productId", (req, res) => {
  store.cart = store.cart.filter((item) => item.productId !== req.params.productId);
  res.status(204).send();
});

module.exports = router;
