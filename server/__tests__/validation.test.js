const { isValidCoupon, isValidCheckout } = require("../src/logic/validation");

describe("isValidCoupon", () => {
  const rates = { SAVE10: 0.1, SAVE20: 0.2 };

  it("accepts a code present in rates", () => {
    expect(isValidCoupon("SAVE10", rates)).toBe(true);
  });

  it("rejects a code not present in rates", () => {
    expect(isValidCoupon("FREESTUFF", rates)).toBe(false);
  });

  it("rejects an empty code", () => {
    expect(isValidCoupon("", rates)).toBe(false);
  });
});

describe("isValidCheckout", () => {
  it("rejects an empty cart", () => {
    expect(isValidCheckout([])).toBe(false);
  });

  it("accepts a non-empty cart", () => {
    expect(isValidCheckout([{ productId: "p1", qty: 1 }])).toBe(true);
  });
});
