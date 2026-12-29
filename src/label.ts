import { products, normal } from "./catalog";
import { labels, nutrition } from "./data";

export interface LabelRead {
  ingredients: string;
  basis: string;
  values: string[];
  raw: string;
}
export interface AssessmentPipeline {
  decompose: (ingredients: string) => Promise<unknown>;
  estimateProportions: (tree: unknown, label: LabelRead) => Promise<unknown>;
  mapInventory: (recipe: unknown) => Promise<unknown>;
  assess: (
    inventory: unknown,
    basis: string,
  ) => Promise<{
    ghgKg: number;
    landM2Yr: number;
    waterLEq: number;
    eutrophicationGPO4Eq: number;
  }>;
  grade: (
    indicators: Awaited<ReturnType<AssessmentPipeline["assess"]>>,
    category: string,
  ) => Promise<string | null>;
}
const fields = [
  /\b(?:energy|calories)\b/i,
  /^(?:total\s+)?fat\b/i,
  /\b(?:saturates|saturated(?: fat(?:ty acids?)?)?)\b/i,
  /\b(?:total\s+)?carbohydrates?\b/i,
  /\b(?:total\s+)?sugars?\b/i,
  /\bproteins?\b/i,
  /\bsalt\b/i,
];
const titles =
  /^(?:typical values|average values|nutrition(?:al)?(?: facts| information| declaration| values)?|per 100|energy\s+\d|allerg(?:en|y) (?:advice|information)|storage|may contain|directions|serving size|keep (?:in|refrigerated))\b/i;
const amount = /[<≤]?\s*\d+(?:[.,]\d+)?\s*(?:kcal|kj|mg|g)\b/gi;
export function parseLabel(raw: string): LabelRead {
  const lines = raw
    .replace(/[|]/g, " ")
    .split(/\r?\n/)
    .map((l) => l.trim().replace(/\s+/g, " "))
    .filter(Boolean);
  const values = fields.map(() => "");
  let ingredients = "",
    reading = false;
  const basis: string[] = [];
  for (const line of lines) {
    const intro = line.match(/^ingredients?(?: list)?\b\s*[:.-]?\s*(.*)/i);
    if (intro) {
      reading = true;
      ingredients = intro[1];
      continue;
    }
    if (
      titles.test(line) ||
      /^(?:.*\bper\s*(?:100|serving|portion)|as sold|as prepared|(?:total )?fat \d)/i.test(
        line,
      )
    )
      reading = false;
    if (reading) {
      ingredients += " " + line;
      continue;
    }
    if (
      /\b(?:per\s*(?:\d|portion|pack|serving|slice|bowl|pot)|100\s*(?:g|ml)\b|as (?:sold|prepared|cooked|consumed)|serving size|when prepared)/i.test(
        line,
      )
    )
      basis.push(line);
    const clean = line
      .replace(/(\d),(\d)/g, "$1.$2")
      .replace(/\b[lI]\s*g\b/g, "1 g")
      .replace(/(\d)\s*¢g\b/gi, "$1 g");
    const pos = fields.findIndex((re) => re.test(clean));
    if (pos < 0) continue;
    const nums = clean
      .match(amount)
      ?.map((t) =>
        t
          .trim()
          .replace(
            /(\d)\s*(kcal|kj|mg|g)$/i,
            (_, n, u) =>
              n +
              " " +
              ({ kj: "kJ", kcal: "kcal", mg: "mg", g: "g" }[
                u.toLowerCase() as "kj" | "kcal" | "mg" | "g"
              ] || u),
          ),
      );
    if (nums?.length)
      values[pos] = [values[pos], ...nums].filter(Boolean).join(" / ");
    else if (pos === 0 && /^calories\s+\d+$/i.test(clean))
      values[0] = clean.split(" ")[1] + " kcal";
  }
  return {
    ingredients: ingredients.trim(),
    basis: [...new Set(basis)].join(" · "),
    values,
    raw,
  };
}
function words(s: string) {
  return normal(s).split(" ").filter(Boolean);
}
// Compare label contents with fictional references. A name or a barcode alone cannot qualify.
export function sampleMatch(label: LabelRead) {
  const basis = normal(
    label.basis.replace(
      /^(?:nutrition(?:al)? (?:information|facts)|typical values)\s*/i,
      "",
    ),
  ).replace(/100 (g|ml)\b/g, "100$1");
  const input = words(label.ingredients);
  if (!input.length || label.values.filter(Boolean).length < 6) return;
  const matches = products.filter((p) => {
    if (
      ![
        "per " + p.unit.replace(" ", ""),
        "per " + p.unit.replace(" ", "") + " as sold",
      ].includes(basis)
    )
      return false;
    const ref = words(labels[p.id][0]);
    const overlap = ref.filter((t) => input.includes(t)).length;
    if (overlap / Math.max(ref.length, input.length) < 0.9) return false;
    const expected = nutrition(p.id);
    return label.values.every(
      (v, i) =>
        !v ||
        v.toLowerCase().replace(/\s/g, "") ===
          expected[i].toLowerCase().replace(/\s/g, ""),
    );
  });
  return matches.length === 1 ? matches[0] : undefined;
}
