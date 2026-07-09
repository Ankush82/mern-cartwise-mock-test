const express = require("express");
const { isValidCoupon } = require("../logic/validation");

const router = express.Router();

const COUPON_RATES = { SAVE10: 0.1, SAVE20: 0.2, WELCOME5: 0.05 };

/**
 * POST /api/coupons/apply  { code, subtotal }
 * Requirement: on a valid code, respond 200 with { code, discount } where
 * `discount` is the rupee amount taken off `subtotal`. On an invalid/unknown
 * code, respond 400 with { error }.
 */
router.post("/apply", (req, res) => {
  const { code, subtotal = 0 } = req.body;

  if (!isValidCoupon(code, COUPON_RATES) || !COUPON_RATES[code]) {
    return res.status(400).json({ error: "Invalid coupon code" });
  }

  const discount = Math.round(subtotal * COUPON_RATES[code]);
  res.json({ code, discount });
});

module.exports = router;
