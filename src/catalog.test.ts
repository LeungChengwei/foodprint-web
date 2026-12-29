import { it, expect } from "vitest";
import {
  alternatives,
  comparable,
  find,
  search,
  remember,
  restore,
  products as all,
  evaluate,
} from "./catalog";
import { distance, labels, nutrition, limits } from "./data";
import { parseLabel, sampleMatch } from "./label";
it("keeps the 32 pack identities and groups consistent", () => {
  expect(all.length).toBe(32);
  expect(new Set(all.map((p) => p.name)).size).toBe(32);
  expect(new Set(all.map((p) => p.category)).size).toBe(8);
  expect(new Set(all.map((p) => p.barcode)).size).toBe(32);
  for (const p of all) {
    expect(find(String(p.id))).toBe(p);
    expect(p.foodType).toBeTruthy();
    expect(p.substitute).toBeTruthy();
    expect(
      [...p.barcode].reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0) %
        10,
    ).toBe(0);
    expect(labels[p.id].length).toBe(8);
    expect(labels[p.id][3]).toBeLessThanOrEqual(labels[p.id][2]);
    expect(labels[p.id][5]).toBeLessThanOrEqual(labels[p.id][4]);
    expect(
      sampleMatch({
        raw: "",
        ingredients: labels[p.id][0],
        values: nutrition(p.id),
        basis: "Per " + p.unit + " as sold",
      }),
    ).toBe(p);
  }
});
it("grades, bands, missing data and sorted catalogue agree", () => {
  expect(all.map((p) => p.grade || "-").join("")).toBe(
    "ABDCEBBDBBDCBECCCDCEBABDBCBBCDB-",
  );
  for (const [n, g] of [
    [0, "A"],
    [20, "B"],
    [40, "C"],
    [60, "D"],
    [80, "E"],
    [100, "E"],
  ] as const)
    expect(
      evaluate(
        0,
        limits[0].map((t) => (t * n) / 100),
      ).grade,
    ).toBe(g);
  expect(evaluate(0, [1, -1, 3, 4]).grade).toBeNull();
  expect(evaluate(0, null).grade).toBeNull();
  expect(evaluate(0, [0.1]).grade).toBeNull();
  expect(all[31].grade).toBeNull();
  expect(search("").map((p) => p.grade || "Z")).toEqual(
    all.map((p) => p.grade || "Z").sort(),
  );
});
it("restricts suggestions to alternatives even after viewing chocolate", () => {
  expect(alternatives(all[0], [17, 6])[0]).toEqual(all[6]);
  for (const p of all)
    for (const q of alternatives(p)) {
      expect(q.group).toBe(p.group);
      expect(q.id).not.toBe(p.id);
      expect(q.grade).toBeTruthy();
    }
  expect(comparable(all[0], all[4])).toBe(true);
  expect(comparable(all[0], all[17])).toBe(false);
  expect(comparable(all[30], all[31])).toBe(false);
  expect(distance(0.12)).toBe(483);
});
it("searches, tolerates typos and limits history", () => {
  expect(search("oat mlk")[0]).toBe(all[0]);
  expect(search("graonla")).toHaveLength(4);
  expect(search("Birchfield")).toHaveLength(3);
  expect(search(all[6].barcode)).toEqual([all[6]]);
  expect(search("oat milk")).toEqual([all[0]]);
  expect(find("__proto__")).toBeUndefined();
  expect(remember([2, 3, 4, 1], 4)).toEqual([4, 2, 3, 1]);
  expect(remember([0, 1, 2, 3, 4, 5, 6, 7], 8)).toHaveLength(8);
  expect(restore("test")).toEqual([]);
});
it("preserves serving columns, decimals, qualifiers and nested ingredients", () => {
  const label = parseLabel(
    "Ingredients: Oats (55%), milk powder, salt,\nfruit (apple, pear).\nNutrition information\nPer 100 g as prepared / per serving (25 g)\nEnergy 440 kJ / 105 kcal 110 kJ / 26 kcal\nFat 1,5 g 0.4 g\nof which saturates <0.1 g 0 g\nCarbohydrate 6 g 1.5 g\nof which sugars 2 g 0.5 g\nProtein 10 g 2.5 g\nSodium 120 mg 30 mg",
  );
  expect(label.ingredients).toBe(
    "Oats (55%), milk powder, salt, fruit (apple, pear).",
  );
  expect(label.basis).toBe("Per 100 g as prepared / per serving (25 g)");
  expect(label.values).toEqual([
    "440 kJ / 105 kcal / 110 kJ / 26 kcal",
    "1.5 g / 0.4 g",
    "<0.1 g / 0 g",
    "6 g / 1.5 g",
    "2 g / 0.5 g",
    "10 g / 2.5 g",
    "",
  ]);
  expect(sampleMatch(label)).toBeUndefined();
});
it("never matches on name or barcode, or when the basis or a value conflicts", () => {
  const lab = {
    ingredients: labels[0][0],
    raw: "",
    basis: "Per 100 ml",
    values: nutrition(0),
  };
  expect(sampleMatch(parseLabel("Oat Milk " + all[0].barcode))).toBeUndefined();
  expect(sampleMatch({ ...lab, basis: "Per 100 g" })).toBeUndefined();
  expect(
    sampleMatch({
      ...lab,
      values: lab.values.map((v, i) => (i === 1 ? "15 g" : v)),
    }),
  ).toBeUndefined();
  expect(sampleMatch({ ...lab, ingredients: labels[4][0] })).toBeUndefined();
});
