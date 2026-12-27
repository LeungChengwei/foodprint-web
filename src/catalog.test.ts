import { expect, it } from "vitest";
import {
  grade,
  products as all,
  find,
  fromLabel,
  search,
  comparable,
  remember,
  restore,
} from "./catalog";
it("keeps 32 examples in eight comparable categories", () => {
  expect(all.length).toBe(32);
  expect(new Set(all.map((p) => p.barcode)).size).toBe(32);
  expect(new Set(all.map((p) => p.category)).size).toBe(8);
  for (const p of all) {
    expect(find(String(p.id))).toEqual(p);
    expect(
      all.filter((q) => p.group === q.group && q.value !== null).length,
    ).toBeGreaterThan(1);
    expect(p.barcode.length).toBe(13);
    expect(
      [...p.barcode].reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0) %
        10,
    ).toBe(0);
    expect(fromLabel(p.brand + " " + p.name + " " + p.size)).toEqual(p);
    expect(fromLabel(p.barcode)).toEqual(p);
  }
});
it("includes boundaries and preserves missing grades", () => {
  expect(grade(0.045, 0)).toBe("B");
  expect(grade(0, 1)).toBe("A");
  expect(grade(0.15, 0)).toBe("E");
  expect(grade(null, 0)).toBeNull();
});
it("does not compare across reference groups or invent a grade", () => {
  expect(comparable(all[4], all[7])).toBe(true);
  expect(comparable(all[1], all[2])).toBe(false);
  expect(comparable(all[30], all[31])).toBe(false);
});
it("handles transposed characters, code and brand queries", () => {
  expect(search("oat mlk")[0].name).toBe("Oat Milk");
  expect(search("graonla")).toHaveLength(4);
  expect(search("Birchfield")).toHaveLength(3);
  expect(search(all[6].barcode)).toEqual([all[6]]);
  expect(search("oat milk")).toEqual([all[0]]);
});
it("rejects unclear text and invalid identifiers", () => {
  expect(find("__proto__")).toBeUndefined();
  expect(fromLabel("Milk chocolate dark chocolate")).toBeUndefined();
  expect(fromLabel("Energy 345 kcal")).toBeUndefined();
});
it("limits session selections and tolerates missing storage", () => {
  expect(remember([2, 3, 4, 1], 4)).toEqual([4, 2, 3, 1]);
  expect(remember([0, 1, 2, 3, 4, 5, 6, 7], 8)).toHaveLength(8);
  expect(restore("test")).toEqual([]);
});
