/**
 * Simulates an async stock check against a data layer. Rejects if any line
 * item requests more units than are currently in stock.
 */
async function checkStock(items, products) {
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      const err = new Error(`Unknown product: ${item.productId}`);
      err.status = 400;
      throw err;
    }
    if (item.qty > product.stock) {
      const err = new Error(`Insufficient stock for ${product.name}`);
      err.status = 400;
      throw err;
    }
  }
}

module.exports = { checkStock };
