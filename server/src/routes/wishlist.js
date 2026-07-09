const express = require("express");
const store = require("../data/store");

const router = express.Router();

router.get("/", (req, res) => {
  res.json(store.wishlist);
});

router.post("/:productId", (req, res) => {
  if (!store.wishlist.includes(req.params.productId)) {
    store.wishlist.push(req.params.productId);
  }
  res.status(201).json(store.wishlist);
});

router.delete("/:productId", (req, res) => {
  store.wishlist = store.wishlist.filter((id) => id !== req.params.productId);
  res.status(204).send();
});

module.exports = router;
