const { paginate } = require("../src/logic/pagination");

describe("paginate", () => {
  const items = Array.from({ length: 13 }, (_, i) => i + 1);

  it("returns the first page by default", () => {
    const result = paginate(items, { pageSize: 6 });
    expect(result.items).toEqual([1, 2, 3, 4, 5, 6]);
    expect(result.totalPages).toBe(3);
  });

  it("returns a partial last page", () => {
    const result = paginate(items, { page: 3, pageSize: 6 });
    expect(result.items).toEqual([13]);
  });

  it("clamps an out-of-range page to the last valid page", () => {
    const result = paginate(items, { page: 99, pageSize: 6 });
    expect(result.page).toBe(3);
    expect(result.items).toEqual([13]);
  });
});
