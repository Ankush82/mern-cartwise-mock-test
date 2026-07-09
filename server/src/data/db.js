const { products } = require("./products");

/** Simulates an async data-layer call (e.g. a real DB query over the network). */
function fetchProductsAsync() {
  return new Promise((resolve) => setTimeout(() => resolve(products), 0));
}

module.exports = { fetchProductsAsync };
