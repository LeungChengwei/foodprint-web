import { Printer } from "lucide-react";
import { products } from "./catalog";
import { Back } from "./main";

// EAN-13 glyphs for a printable set of internal demonstration codes.
const glyphs = [
  "0001101",
  "0011001",
  "0010011",
  "0111101",
  "0100011",
  "0110001",
  "0101111",
  "0111011",
  "0110111",
  "0001011",
];
function Bars({ code }: { code: string }) {
  const bits = code
    .slice(1)
    .split("")
    .map((c) => glyphs[Number(c)]);
  const pattern =
    "101" +
    bits.slice(0, 6).join("") +
    "01010" +
    bits
      .slice(6)
      .join("")
      .split("")
      .map((i) => 1 - Number(i))
      .join("") +
    "101";
  return (
    <svg
      viewBox="0 0 119 45"
      aria-label={code}
      role="img"
      shapeRendering="crispEdges"
    >
      <rect width="119" height="45" fill="white" />
      {[...pattern].map(
        (i, k) =>
          i === "1" && <rect key={k} x={12 + k} y={4} width={1} height={30} />,
      )}
      <text
        x="59"
        y="42"
        fontSize="6"
        textAnchor="middle"
        fontFamily="monospace"
      >
        {code}
      </text>
    </svg>
  );
}
export function SampleSheet() {
  return (
    <section className="samples">
      <Back to="help">How it works</Back>
      <div className="row">
        <h1>Sample labels</h1>
        <button className="button small" onClick={() => window.print()}>
          <Printer />
          Print
        </button>
      </div>
      <p>
        Scan a single label from another screen or a printout. These example
        codes are only for the FoodPrint demo.
      </p>
      <div className="grid">
        {products.map((p) => (
          <article key={p.id}>
            <strong>{p.name}</strong>
            <p>
              {p.brand} · {p.size}
            </p>
            <Bars code={p.barcode} />
          </article>
        ))}
      </div>
    </section>
  );
}
