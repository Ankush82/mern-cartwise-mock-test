const express = require("express");
const { products } = require("../data/products");
const store = require("../data/store");

const router = express.Router();

router.get("/", (req, res) => {
  res.json(store.cart);
});

/**
 * POST /api/cart  { productId, qty }
 * Requirement: if `productId` already has a line item in the cart, increase
 * its `qty` by the requested amount instead of adding a duplicate row.
 * Currently every call pushes a brand-new entry, so adding the same product
 * twice produces two separate line items instead of one with qty 2.
 */
router.post("/", (req, res) => {
  const { productId, qty = 1 } = req.body;
  const product = products.find((p) => p.id === productId);
  if (!product) return res.status(404).json({ error: "Product not found" });

  store.cart.push({ productId, name: product.name, price: product.price, qty });
  res.status(201).json(store.cart);
});

router.delete("/:productId", (req, res) => {
  store.cart = store.cart.filter((item) => item.productId !== req.params.productId);
  res.status(204).send();
});

module.exports = router;
