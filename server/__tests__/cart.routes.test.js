const request = require("supertest");
const app = require("../src/app");

describe("POST /api/cart", () => {
  it("adds a new line item", async () => {
    const res = await request(app).post("/api/cart").send({ productId: "p1", qty: 1 });
    expect(res.status).toBe(201);
    expect(res.body.find((i) => i.productId === "p1")).toBeTruthy();
  });

  it("merges quantity when the same product is added again", async () => {
    await request(app).post("/api/cart").send({ productId: "p2", qty: 1 });
    const res = await request(app).post("/api/cart").send({ productId: "p2", qty: 2 });

    const lineItems = res.body.filter((i) => i.productId === "p2");
    expect(lineItems).toHaveLength(1);
    expect(lineItems[0].qty).toBe(3);
  });

  it("404s for an unknown product", async () => {
    const res = await request(app).post("/api/cart").send({ productId: "does-not-exist", qty: 1 });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/cart/:productId", () => {
  it("removes the matching line item", async () => {
    await request(app).post("/api/cart").send({ productId: "p3", qty: 1 });
    const del = await request(app).delete("/api/cart/p3");
    expect(del.status).toBe(204);

    const list = await request(app).get("/api/cart");
    expect(list.body.find((i) => i.productId === "p3")).toBeUndefined();
  });
});
