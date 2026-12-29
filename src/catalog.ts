import { classification, limits, otherImpacts } from "./data";
// Fictional study scenarios. The prototype never assigns a grade to an unknown pack.
export const categories = [
  "Milk & alternatives",
  "Granola",
  "Yogurt",
  "Crackers",
  "Chocolate",
  "Soup",
  "Pasta",
  "Snacks",
] as const;
export const letters = ["A", "B", "C", "D", "E"];
const entries: [string, string, number, string, number | null, string][] = [
  ["Oat Milk", "Riverbend", 0, "1 L", 0.04, "e6f1df"],
  ["Apricot Granola", "Sunmeadow", 1, "400 g", 0.14, "fff0ce"],
  ["Greek Yogurt", "Birchfield", 2, "450 g", 0.18, "e4effa"],
  ["Sea Salt Crackers", "Coastal Pantry", 3, "180 g", 0.19, "fce6dd"],
  ["Whole Milk", "Highland Dairy", 0, "1 L", 0.16, "e4ecf9"],
  ["Almond Milk", "Golden Orchard", 0, "1 L", 0.05, "f9edd7"],
  ["Soy Milk", "Meadowvale", 0, "1 L", 0.06, "efe8fb"],
  ["Skimmed Milk", "Riverside Dairy", 0, "500 ml", 0.13, "e5f2e7"],
  ["Oat Crackers", "Oakstone", 3, "150 g", 0.12, "e4ebf7"],
  ["Rye Crackers", "Riverland", 3, "200 g", 0.15, "f5ead9"],
  ["Herb Crackers", "Willowcreek", 3, "160 g", 0.24, "eef0df"],
  ["Berry Granola", "Summerhill", 1, "350 g", 0.19, "ffe2e8"],
  ["Honey Granola", "Riverbend", 1, "450 g", 0.15, "fff1d4"],
  ["Cocoa Granola", "Cinderbrook", 1, "300 g", 0.28, "f4e3d8"],
  ["Berry Yogurt", "Birchfield", 2, "150 g", 0.15, "fae3ef"],
  ["Vanilla Yogurt", "Birchfield", 2, "180 g", 0.12, "fff2d0"],
  ["Dark Chocolate", "Artisan Cacao", 4, "100 g", 0.69, "eeebf7"],
  ["Milk Chocolate", "Creekside", 4, "125 g", 0.88, "e1f3ff"],
  ["Orange Chocolate", "Valencia", 4, "90 g", 0.72, "ffe5ce"],
  ["Hazelnut Chocolate", "Rivermere", 4, "100 g", 1.1, "faefde"],
  ["Tomato Soup", "Harvest Valley", 5, "400 g", 0.06, "fbe5dc"],
  ["Pea Soup", "Greenfield", 5, "350 g", 0.03, "e8f1dc"],
  ["Pumpkin Soup", "Sunmeadow", 5, "400 g", 0.05, "ffefcb"],
  ["Mushroom Soup", "Woodland", 5, "300 g", 0.11, "f2e9dc"],
  ["Penne", "Bella Terra", 6, "500 g", 0.11, "e4eef8"],
  ["Fusilli", "Tuscan Mill", 6, "500 g", 0.14, "f7ecd5"],
  ["Rigatoni", "Rossi", 6, "400 g", 0.1, "ffe4dc"],
  ["Lentil Pasta", "Natura Pasta", 6, "250 g", 0.06, "e2f0e8"],
  ["Sea Salt Crisps", "Willow Creek", 7, "140 g", 0.18, "eef0d9"],
  ["Beetroot Crisps", "Root & River", 7, "90 g", 0.23, "fde2ef"],
  ["Popcorn", "Golden Fields", 7, "100 g", 0.07, "fff1cf"],
  ["Corn Chips", "Southridge", 7, "120 g", null, "d8f3ee"],
];
function code(id: number) {
  const digits = "02000000" + String(id + 1).padStart(4, "0");
  return (
    digits +
    ((10 -
      ([...digits].reduce((a, c, k) => a + Number(c) * (k % 2 ? 3 : 1), 0) %
        10)) %
      10)
  );
}
export function evaluate(group: number, values: number[] | null) {
  if (
    !values ||
    values.length !== 4 ||
    values.some((n) => !Number.isFinite(n) || n < 0)
  )
    return { impact: null, grade: null };
  const normalised = values.map((n, i) =>
    Math.min(100, (n * 100) / limits[group][i]),
  );
  const score = Math.round((normalised.reduce((a, b) => a + b) / 4) * 10) / 10;
  return {
    impact: { values, normalised, score },
    grade: letters[Math.min(4, Math.floor(score / 20))],
  };
}
export const products = entries.map(
  ([name, brand, group, size, value, tint], id) => {
    const others = otherImpacts[id];
    return {
      id,
      name,
      brand,
      group,
      size,
      category: categories[group],
      tint: "#" + tint,
      unit: group === 0 ? "100 ml" : "100 g",
      barcode: code(id),
      ...classification(id, group),
      ...evaluate(group, others && value !== null ? [value, ...others] : null),
    };
  },
);
export type Product = (typeof products)[number];
export function find(id?: string) {
  return id && /^\d{1,2}$/.test(id) ? products[Number(id)] : undefined;
}
export function comparable(a: Product, b: Product) {
  return (
    a.group === b.group &&
    a.unit === b.unit &&
    a.impact !== null &&
    b.impact !== null
  );
}
export function normal(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
function near(a: string, b: string) {
  if (
    a.length < 3 ||
    (a.length === 3 && b.length !== 4) ||
    Math.abs(a.length - b.length) > 1
  )
    return false;
  const i = [...a].findIndex((c, i) => c !== b[i]);
  if (i < 0) return true;
  return a.length === b.length
    ? a.slice(i + 1) === b.slice(i + 1) ||
        (a.slice(i + 2) === b.slice(i + 2) &&
          a[i] === b[i + 1] &&
          a[i + 1] === b[i])
    : a.length > b.length
      ? a.slice(i + 1) === b.slice(i)
      : a.slice(i) === b.slice(i + 1);
}
// Keep the ID-indexed product list intact for links, images and scan matches.
function gradeRank(p: Product) {
  return p.grade === null ? letters.length : letters.indexOf(p.grade);
}
const catalogue = [...products].sort((a, b) => gradeRank(a) - gradeRank(b));

export function search(s: string) {
  const tokens = normal(s).split(" ");
  return catalogue.filter((p) => {
    const target = normal([p.name, p.brand, p.category, p.barcode].join(" "));
    return tokens.every(
      (t) =>
        target.includes(t) ||
        (!/^[0-9]+$/.test(t) && target.split(" ").some((w) => near(t, w))),
    );
  });
}
export function alternatives(p: Product, recent: number[] = []) {
  return search("")
    .filter(
      (q) =>
        q.id !== p.id &&
        q.substitute === p.substitute &&
        q.group === p.group &&
        q.unit === p.unit &&
        q.grade,
    )
    .sort(
      (a, b) =>
        (a.foodType === p.foodType ? 0 : 1) -
          (b.foodType === p.foodType ? 0 : 1) ||
        (recent.includes(a.id) ? recent.indexOf(a.id) : 100) -
          (recent.includes(b.id) ? recent.indexOf(b.id) : 100),
    );
}
export function remember(ids: number[], id: number) {
  return [id, ...ids.filter((x) => x !== id)].slice(0, 8);
}
export function restore(key: string) {
  try {
    const v: unknown = JSON.parse(sessionStorage.getItem(key) || "[]");
    if (Array.isArray(v))
      return [
        ...new Set<number>(v.filter((n) => Number.isInteger(n) && products[n])),
      ].slice(0, 8);
  } catch {}
  return [];
}
