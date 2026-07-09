const { filterProducts } = require("../src/logic/filters");

const catalog = [
  { id: "a", name: "Running Shoes", category: "apparel" },
  { id: "b", name: "Running Shorts", category: "apparel" },
  { id: "c", name: "Table Lamp", category: "home" },
];

describe("filterProducts", () => {
  it("matches search case-insensitively", () => {
    const result = filterProducts(catalog, { search: "RUNNING" });
    expect(result.map((p) => p.id)).toEqual(["a", "b"]);
  });

  it("filters by category", () => {
    const result = filterProducts(catalog, { category: "home" });
    expect(result.map((p) => p.id)).toEqual(["c"]);
  });

  it("applies both filters together", () => {
    const result = filterProducts(catalog, { search: "running", category: "apparel" });
    expect(result.map((p) => p.id)).toEqual(["a", "b"]);
  });
});
