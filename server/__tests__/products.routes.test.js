const request = require("supertest");
const app = require("../src/app");

describe("GET /api/products", () => {
  it("returns a paginated response shape", async () => {
    const res = await request(app).get("/api/products?pageSize=6");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.items).toHaveLength(6);
    expect(res.body.total).toBe(26);
    expect(res.body.totalPages).toBe(5);
  });

  it("filters by search and category together", async () => {
    const res = await request(app).get("/api/products?search=running&category=apparel");
    expect(res.status).toBe(200);
    expect(res.body.items.every((p) => p.category === "apparel")).toBe(true);
    expect(res.body.items.length).toBeGreaterThan(0);
  });

  it("returns the correct page", async () => {
    const res = await request(app).get("/api/products?page=5&pageSize=6");
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(2);
  });
});
