const request = require("supertest");
const app = require("../src/app");

describe("POST /api/coupons/apply", () => {
  it("returns a discount amount under the `discount` key", async () => {
    const res = await request(app).post("/api/coupons/apply").send({ code: "SAVE10", subtotal: 1000 });
    expect(res.status).toBe(200);
    expect(res.body.discount).toBe(100);
  });

  it("rejects an unknown coupon code", async () => {
    const res = await request(app).post("/api/coupons/apply").send({ code: "FREESTUFF", subtotal: 1000 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });
});
