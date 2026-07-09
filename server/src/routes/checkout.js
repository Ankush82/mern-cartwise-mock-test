const express = require("express");
const { products } = require("../data/products");
const { isValidCheckout } = require("../logic/validation");
const { checkStock } = require("../logic/inventory");
const store = require("../data/store");

const router = express.Router();

/**
 * POST /api/checkout  { items: [{ productId, name, price, qty }], discount }
 * Requirement: 400 with { error } for an empty cart; 400 with { error } if
 * any item requests more units than are in stock; otherwise 201 with the
 * created order. Stock failures must come back as a normal JSON error
 * response, not a server crash or a raw HTML error page.
 */
router.post("/", async (req, res) => {
  const { items = [], discount = 0 } = req.body;

  if (!isValidCheckout(items) || items.length === 0) {
    return res.status(400).json({ error: "Cart is empty" });
  }

  // checkStock rejects on insufficient stock. Nothing here catches that
  // rejection, so it propagates out of this async handler.
  await checkStock(items, products);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = Math.max(0, subtotal - discount);
  const order = { orderId: store.nextOrderId++, items, total };
  res.status(201).json(order);
});

module.exports = router;
