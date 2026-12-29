// Fictional English labels. The order is the stable pack ID in catalog.ts.
// Nutrition is per 100 ml for milk and alternatives, per 100 g for all other foods.
type Label = [string, number, number, number, number, number, number, number];
export const nutrients = [
  "Energy",
  "Fat",
  "Saturates",
  "Carbohydrate",
  "Sugars",
  "Protein",
  "Salt",
];
export const labels: Label[] = [
  [
    "Water, wholegrain oats (12%), sunflower oil, calcium carbonate, sea salt, vitamin D.",
    46,
    1.5,
    0.2,
    6.7,
    3.8,
    1,
    0.1,
  ],
  [
    "Rolled oats (55%), dried apricots (15%), almonds, sunflower oil, honey, pumpkin seeds.",
    426,
    15,
    2,
    60,
    19,
    10,
    0.06,
  ],
  [
    "Strained cow's milk, cream (milk), live yogurt cultures.",
    121,
    8,
    5.2,
    4,
    4,
    8,
    0.1,
  ],
  [
    "Wheat flour, sunflower oil, water, barley malt extract, sea salt (1.5%), yeast.",
    440,
    14,
    1.7,
    68,
    2.4,
    9,
    1.5,
  ],
  ["Pasteurised whole cow's milk.", 65, 3.7, 2.4, 4.7, 4.7, 3.5, 0.1],
  [
    "Water, almonds (5%), cane sugar, calcium carbonate, sea salt, vitamin E.",
    28,
    1.7,
    0.2,
    2.2,
    2.1,
    1,
    0.09,
  ],
  [
    "Water, soybeans (9%), calcium phosphate, sea salt, vitamin B12.",
    34,
    1.8,
    0.3,
    0.8,
    0.5,
    3.4,
    0.1,
  ],
  ["Pasteurised skimmed cow's milk.", 35, 0.1, 0.1, 5, 5, 3.5, 0.11],
  [
    "Wholegrain oats (52%), wheat flour, rapeseed oil, oat bran, salt, raising agent (sodium bicarbonate).",
    431,
    15,
    2,
    60,
    1.2,
    11,
    1.1,
  ],
  [
    "Wholegrain rye flour (85%), water, flaxseed, yeast, sea salt.",
    349,
    3.1,
    0.5,
    63,
    1.4,
    10,
    1.2,
  ],
  [
    "Wheat flour, olive oil, rosemary (2%), thyme, garlic, sea salt, yeast.",
    455,
    17,
    2.6,
    66,
    2,
    9,
    1.2,
  ],
  [
    "Wholegrain oats (58%), raspberry pieces, blueberries, sunflower seeds, maple syrup, rapeseed oil.",
    418,
    12,
    1.8,
    65,
    17,
    9,
    0.07,
  ],
  [
    "Rolled oats (64%), honey (12%), walnuts, sunflower oil, barley flakes, sea salt.",
    439,
    16,
    2.1,
    60,
    15,
    10,
    0.15,
  ],
  [
    "Wholegrain oats, dark chocolate (cocoa mass, sugar, cocoa butter), rapeseed oil, cocoa powder, hazelnuts.",
    467,
    19,
    5.1,
    61,
    21,
    10,
    0.14,
  ],
  [
    "Yogurt (milk, live cultures), strawberry puree (8%), raspberries, sugar, pectin.",
    98,
    3,
    1.9,
    13,
    12.5,
    4.5,
    0.12,
  ],
  [
    "Yogurt (milk, live cultures), cane sugar, vanilla extract (1%), lemon juice.",
    92,
    2.8,
    1.8,
    12,
    11.8,
    4.7,
    0.1,
  ],
  [
    "Cocoa mass, sugar, cocoa butter, emulsifier (soy lecithin), vanilla extract. Cocoa solids 70% minimum.",
    571,
    40,
    24,
    36,
    29,
    8,
    0.02,
  ],
  [
    "Sugar, cocoa butter, whole milk powder, cocoa mass, whey powder (milk), soy lecithin.",
    542,
    31,
    19,
    57,
    55,
    8,
    0.24,
  ],
  [
    "Sugar, cocoa mass, cocoa butter, orange peel (6%), milk powder, orange oil.",
    528,
    29,
    17,
    59,
    52,
    6,
    0.12,
  ],
  [
    "Sugar, hazelnuts (22%), cocoa butter, cocoa mass, skimmed milk powder, soy lecithin.",
    579,
    39,
    15,
    47,
    44,
    9,
    0.18,
  ],
  [
    "Tomatoes (65%), water, onion, cream (milk), sugar, corn starch, salt, basil.",
    53,
    2,
    1.1,
    7,
    4.8,
    1.3,
    0.57,
  ],
  [
    "Garden peas (46%), water, onions, potatoes, mint, rapeseed oil, sea salt.",
    61,
    1.2,
    0.2,
    8,
    3.1,
    3.6,
    0.45,
  ],
  [
    "Pumpkin (44%), water, carrot, potatoes, onion, cream (milk), nutmeg, salt.",
    48,
    1.5,
    0.8,
    7,
    3.4,
    1.1,
    0.54,
  ],
  [
    "Water, mushrooms (27%), cream (milk), onion, wheat flour, butter (milk), thyme, salt.",
    73,
    4.4,
    2.7,
    6.2,
    1.5,
    2,
    0.64,
  ],
  ["Durum wheat semolina, spring water.", 357, 1.5, 0.3, 72, 3.2, 12, 0.01],
  ["Italian durum wheat semolina, water.", 353, 1.4, 0.3, 71, 3, 12.5, 0.02],
  ["Bronze cut durum wheat semolina, water.", 359, 1.6, 0.4, 72, 3.4, 13, 0.01],
  ["Red lentil flour (100%).", 342, 1.7, 0.3, 54, 2, 25, 0.03],
  [
    "Potatoes, sunflower oil, sea salt (1.2%).",
    528,
    32,
    3.4,
    52,
    0.5,
    6.3,
    1.2,
  ],
  ["Beetroot (67%), rapeseed oil, sea salt.", 492, 29, 2.7, 46, 31, 7, 1.1],
  [
    "Popping corn (83%), sunflower oil, sea salt.",
    436,
    16,
    1.7,
    58,
    0.8,
    9,
    0.78,
  ],
  [
    "Wholegrain maize (75%), sunflower oil, sea salt.",
    487,
    23,
    2.4,
    63,
    1.1,
    7,
    1.3,
  ],
];
// Land occupation (m²·year), scarcity-weighted water (L-eq), aquatic nutrient load (g PO4-eq).
export const otherImpacts: ([number, number, number] | null)[] = [
  [0.08, 9, 0.12],
  [0.31, 44, 0.38],
  [0.9, 56, 0.91],
  [0.26, 36, 0.48],
  [1.05, 67, 1.19],
  [0.12, 78, 0.15],
  [0.23, 16, 0.22],
  [0.82, 56, 1.01],
  [0.15, 19, 0.26],
  [0.2, 21, 0.31],
  [0.35, 51, 0.69],
  [0.43, 68, 0.61],
  [0.34, 50, 0.41],
  [0.86, 129, 1.09],
  [0.64, 47, 0.72],
  [0.43, 28, 0.54],
  [1.51, 117, 3.5],
  [1.92, 159, 4.52],
  [1.63, 142, 3.65],
  [2.45, 245, 5.73],
  [0.09, 24, 0.2],
  [0.05, 7, 0.09],
  [0.07, 14, 0.16],
  [0.3, 41, 0.54],
  [0.21, 24, 0.31],
  [0.34, 38, 0.43],
  [0.18, 19, 0.27],
  [0.13, 12, 0.16],
  [0.28, 46, 0.4],
  [0.41, 69, 0.61],
  [0.13, 14, 0.19],
  null,
];
// Fixed demo reference ceilings by grade group, in the same units as the four indicators.
export const limits: number[][] = [
  [0.2, 1.1, 80, 1.3],
  [0.32, 1, 150, 1.25],
  [0.25, 1.2, 80, 1.3],
  [0.35, 0.5, 80, 1],
  [1.2, 2.7, 280, 6.5],
  [0.16, 0.4, 60, 0.8],
  [0.25, 0.6, 70, 0.8],
  [0.32, 0.55, 90, 0.9],
];
// Local groupings informed by the branded-food shelving categories in FoodData Central.
const foodTypes = [
  "Plant Based Milk",
  "Cereal",
  "Yogurt",
  "Crackers & Biscotti",
  "Chocolate",
  "Canned Soup",
  "Pasta by Shape & Type",
  "Chips, Pretzels & Snacks",
];
export function classification(id: number, group: number) {
  const foodType = [4, 7].includes(id)
    ? "Milk"
    : id === 30
      ? "Popcorn, Peanuts, Seeds & Related Snacks"
      : foodTypes[group];
  const substitute =
    group === 0
      ? "Milk drinks"
      : group === 7
        ? "Savoury snacks"
        : foodTypes[group];
  return { foodType, substitute };
}
export const metrics = [
  {
    name: "Greenhouse gas emissions",
    short: "Emissions",
    unit: "kg CO₂e",
    description:
      "The warming effect of greenhouse gases, expressed as an equivalent amount of carbon dioxide.",
  },
  {
    name: "Land use",
    short: "Land use",
    unit: "m²·yr",
    description:
      "The area of land occupied over time. One square metre for one year equals one square metre-year.",
  },
  {
    name: "Water stress",
    short: "Water stress",
    unit: "L-eq",
    description:
      "Water use weighted by local scarcity. A litre used in a dry region counts more than a litre in a water-rich region.",
  },
  {
    name: "Eutrophication potential",
    short: "Eutrophication",
    unit: "g PO₄-eq",
    description:
      "The potential for excess nutrients to cause algal blooms and reduce oxygen in water, expressed in phosphate equivalents.",
  },
];
export const epa =
  "https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle";
export function distance(kg: number) {
  return Math.round((kg / 0.4) * 1609.344);
}
export function format(n: number) {
  return Number(n.toFixed(3)).toLocaleString("en-GB", {
    maximumFractionDigits: 3,
  });
}
export function nutrition(id: number) {
  const [, energy, ...values] = labels[id];
  return [
    Math.round(energy * 4.184) + " kJ / " + energy + " kcal",
    ...values.map((n) => n + " g"),
  ];
}
