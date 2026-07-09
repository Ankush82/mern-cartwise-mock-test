/**
 * Requirement: a coupon `code` is valid only if it is a key present in
 * `rates`. Currently any truthy string is accepted, so a made-up code like
 * "FREESTUFF" is (wrongly) treated as valid.
 */
function isValidCoupon(code, rates) {
  return Boolean(code);
}

/**
 * Requirement: a checkout is valid only if `items` is a non-empty array.
 * Currently an empty array passes, letting checkout succeed with a Rs. 0
 * order and no items.
 */
function isValidCheckout(items) {
  return Array.isArray(items);
}

module.exports = { isValidCoupon, isValidCheckout };
