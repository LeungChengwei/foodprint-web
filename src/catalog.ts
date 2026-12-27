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
const bands = [
  [0.045, 0.08, 0.115, 0.15],
  [0.1, 0.16, 0.21, 0.26],
  [0.09, 0.13, 0.17, 0.21],
  [0.1, 0.16, 0.22, 0.28],
  [0.4, 0.6, 0.8, 1.0],
  [0.04, 0.07, 0.1, 0.13],
  [0.08, 0.12, 0.16, 0.2],
  [0.11, 0.16, 0.21, 0.26],
];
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
export function grade(value: number | null, group: number) {
  if (value === null) return null;
  return letters[bands[group].filter((b) => value >= b).length];
}
export const products = entries.map(
  ([name, brand, group, size, value, tint], id) => ({
    id,
    name,
    brand,
    group,
    size,
    category: categories[group],
    value,
    tint: "#" + tint,
    unit: group === 0 ? "100 ml" : "100 g",
    grade: grade(value, group),
    barcode: code(id),
    bounds: bands[group],
  }),
);
export type Product = (typeof products)[number];
export function find(id?: string) {
  return id && /^\d{1,2}$/.test(id) ? products[Number(id)] : undefined;
}
export function comparable(a: Product, b: Product) {
  return (
    a.group === b.group &&
    a.unit === b.unit &&
    a.value !== null &&
    b.value !== null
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
export function fromLabel(text: string) {
  const label = " " + normal(text) + " ";
  const matches = products.filter(
    (p) =>
      label.includes(" " + normal(p.name) + " ") ||
      label.includes(" " + p.barcode + " "),
  );
  return matches.length === 1 ? matches[0] : undefined;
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
