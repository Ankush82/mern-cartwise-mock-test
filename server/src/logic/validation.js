/** A coupon `code` is valid only if it is a key present in `rates`. */
function isValidCoupon(code, rates) {
  return Boolean(code) && Object.prototype.hasOwnProperty.call(rates, code);
}

/** A checkout is valid only if `items` is a non-empty array. */
function isValidCheckout(items) {
  return Array.isArray(items) && items.length > 0;
}

module.exports = { isValidCoupon, isValidCheckout };
