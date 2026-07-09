const request = require("supertest");
const app = require("../src/app");

describe("POST /api/checkout", () => {
  it("rejects an empty cart with a JSON error", async () => {
    const res = await request(app).post("/api/checkout").send({ items: [] });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });

  it("creates an order for a valid cart", async () => {
    const res = await request(app)
      .post("/api/checkout")
      .send({ items: [{ productId: "p9", name: "Cotton T-Shirt", price: 599, qty: 2 }], discount: 100 });
    expect(res.status).toBe(201);
    expect(res.body.total).toBe(599 * 2 - 100);
  });

  it("responds with a JSON error (not an HTML error page) when stock is insufficient", async () => {
    // p7 (Portable SSD) has stock: 2 in the seed data.
    const res = await request(app)
      .post("/api/checkout")
      .send({ items: [{ productId: "p7", name: "Portable SSD", price: 5499, qty: 5 }], discount: 0 });
    expect(res.status).toBe(400);
    expect(res.type).toBe("application/json");
    expect(res.body.error).toMatch(/stock/i);
  });
});
