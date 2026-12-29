import {
  Cloud,
  LandPlot,
  Droplets,
  Waves,
  ChevronDown,
  CarFront,
  ArrowRight,
  TriangleAlert,
  Check,
} from "lucide-react";
import { useState } from "react";
import { products, letters, type Product, comparable } from "./catalog";
import {
  metrics,
  format,
  distance,
  epa,
  limits,
  labels,
  nutrition,
  nutrients,
} from "./data";
import { Back, Pack, ScaleBar } from "./main";
const icons = [Cloud, LandPlot, Droplets, Waves];
export function LabelPanel({ p }: { p: Product }) {
  return (
    <details className="ingredients">
      <summary>
        Ingredients &amp; nutrition <ChevronDown size={18} />
      </summary>
      <small>Example label · {p.foodType}</small>
      <p>{labels[p.id][0]}</p>
      <strong>Per {p.unit} as sold</strong>
      {nutrition(p.id).map((v, i) => (
        <div className="row" key={i}>
          {nutrients[i]}
          <b>{v}</b>
        </div>
      ))}
    </details>
  );
}
function Road({ kg }: { kg: number }) {
  const m = distance(kg);
  return (
    <div className="equivalent">
      <div className="carIcon">
        <CarFront size={29} />
      </div>
      <div>
        <b>
          About{" "}
          {m >= 1000 ? format(Math.round(m / 10) / 100) + " km" : m + " m"} by
          car
        </b>
        <small>
          Roughly the same warming impact as the tailpipe CO₂ from driving this
          far in an average US passenger vehicle.{" "}
          <a target="_blank" rel="noreferrer" href={epa}>
            US EPA · 400 g CO₂ per mile
          </a>
        </small>
      </div>
    </div>
  );
}
function MetricTitle({ index }: { index: number }) {
  const Icon = icons[index];
  return (
    <div className={"metricTitle tone" + index}>
      <span>
        <Icon size={21} />
      </span>
      <h3>{metrics[index].name}</h3>
    </div>
  );
}
export function About({ p, source }: { p: Product; source: string }) {
  if (!p.impact) return null;
  const { score, normalised, values } = p.impact;
  const ref = products.filter((a) => a.group === p.group && a.impact);
  const top = normalised.indexOf(Math.max(...normalised));
  const back = source === "compare" ? "compare" : "item/" + p.id + "/" + source;
  return (
    <section className="aboutPage">
      <Back to={back}>{source === "compare" ? "Comparison" : p.name}</Back>
      <h1>About this grade</h1>
      <div className="gradeHero panel">
        <div className="mini">
          <Pack p={p} />
          <div>
            <span className="over">Demo · per {p.unit}</span>
            <h2>{p.name}</h2>
            <p>{p.category}</p>
          </div>
        </div>
        <div>
          <ScaleBar p={p} />
          <p>
            Impact score <b>{score} / 100</b>. The largest contribution comes
            from {metrics[top].name.toLowerCase()} after scaling. Lower scores
            mean less impact within this group.
          </p>
        </div>
      </div>
      <h2>Four parts of the grade</h2>
      <p>
        Each bar shows the share of its own example limit. The marker shows the
        average of {ref.length} graded samples in this category, including this
        one.
      </p>
      <div className="metrics">
        {metrics.map((metric, i) => {
          const avg =
            ref.reduce((sum, a) => sum + a.impact!.values[i], 0) / ref.length;
          const delta = Math.round(Math.abs(values[i] / avg - 1) * 100);
          return (
            <article className={"metric panel tone" + i} key={metric.short}>
              <MetricTitle index={i} />
              <div className="metricNumber">
                <b>{format(values[i])}</b> {metric.unit}{" "}
                <span>per {p.unit}</span>
              </div>
              <div className="gauge" aria-hidden="true">
                <span style={{ width: normalised[i] + "%" }} />
                <i
                  style={{
                    left: Math.min(100, (avg * 100) / limits[p.group][i]) + "%",
                  }}
                />
              </div>
              <div className="metricCompare">
                <span>
                  Sample average · {format(avg)} {metric.unit}
                </span>
                <b>
                  {delta
                    ? delta + "% " + (values[i] < avg ? "below" : "above")
                    : "Near average"}
                </b>
              </div>
              <p>{metric.description}</p>
              {i === 0 && <Road kg={values[0]} />}
            </article>
          );
        })}
      </div>
      <details className="method">
        <summary>
          How the example grade is calculated <ChevronDown />
        </summary>
        <p>
          We divide each example value by its category limit and cap it at 100%.
          We take the mean of these four percentages and round it to one decimal
          place before grading.
        </p>
        {metrics.map((m, i) => (
          <div key={m.short} className="range">
            <span>{m.short}</span>
            <b>
              {format(values[i])} / {format(limits[p.group][i])} {m.unit} ·{" "}
              {normalised[i].toFixed(1)}%
            </b>
          </div>
        ))}
        <h3>Example score bands</h3>
        {letters.map((g, i) => (
          <div key={g} className="range">
            <span className={"badge " + g}>{g}</span>
            {i === 4 ? "80 to 100" : i * 20 + " to below " + (i * 20 + 20)}
            {p.grade === g && <Check size={18} />}
          </div>
        ))}
        <p>
          The four indicators draw on{" "}
          <a
            href="https://doi.org/10.1073/pnas.2120584119"
            target="_blank"
            rel="noreferrer"
          >
            Clark et al. (2022)
          </a>
          . The data, category limits and letter bands are specific to this
          demonstration. They have not been independently validated.
        </p>
      </details>
      <a href={"#" + back} className="button outline">
        {source === "compare" ? "Back to comparison" : "Back to product"}
      </a>
    </section>
  );
}
export function Warning({ items }: { items: Product[] }) {
  const mixed = new Set(items.map((p) => p.group)).size > 1;
  const units = new Set(items.map((p) => p.unit)).size > 1;
  return mixed || units ? (
    <div className="warning" role="alert">
      <TriangleAlert />
      <div>
        <b>Different food categories</b>
        <p>
          These grades cannot be directly compared because the products are
          assessed within different food categories. Please refer to the
          estimated greenhouse gas emissions on a consistent measurement basis
          for comparison.
        </p>
        {units && (
          <strong>
            100 g and 100 ml are different amounts. Values are shown separately.
          </strong>
        )}
      </div>
    </div>
  ) : null;
}
function Swap({ items }: { items: Product[] }) {
  const ordered = [...items].sort(
    (a, b) => b.impact!.values[0] - a.impact!.values[0],
  );
  const [from, setFrom] = useState(ordered[0]),
    [to, setTo] = useState(ordered[ordered.length - 1]);
  const old = from.impact!.values,
    next = to.impact!.values,
    diff = old[0] - next[0];
  const up = metrics
    .filter((_, i) => next[i] > old[i])
    .map((m) => m.short.toLowerCase());
  function selector(
    a: Product,
    b: Product,
    select: (p: Product) => void,
    other: (p: Product) => void,
    label: string,
  ) {
    return (
      <label>
        {label}
        <select
          value={a.id}
          onChange={(e) => {
            const chosen = products[Number(e.target.value)];
            if (chosen === b) other(a);
            select(chosen);
          }}
        >
          {items.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <article className="swap panel">
      <div className="over">Example switch · per {from.unit}</div>
      <h2>What changes if you switch?</h2>
      <div className="switches">
        {selector(from, to, setFrom, setTo, "From")}
        <ArrowRight />
        {selector(to, from, setTo, setFrom, "To")}
      </div>
      <div aria-live="polite">
        <h3>
          {diff === 0
            ? "Same emissions"
            : format(Math.round((Math.abs(diff) * 1000) / old[0]) / 10) +
              "% " +
              (diff > 0 ? "lower" : "higher") +
              " emissions"}
        </h3>
        <p>
          {diff === 0
            ? "Both examples have the same greenhouse gas estimate."
            : format(Math.abs(diff)) +
              " kg CO₂e " +
              (diff > 0 ? "less" : "more") +
              " per " +
              from.unit +
              "."}{" "}
          {up.length
            ? "Higher for " + up.join(", ") + "."
            : "None of the four indicators increase."}
        </p>
        {diff !== 0 && <Road kg={Math.abs(diff)} />}
      </div>
    </article>
  );
}
export function ComparisonCharts({ items }: { items: Product[] }) {
  const graded = items.filter((p) => p.impact);
  const units = [...new Set(graded.map((p) => p.unit))];
  const canSwitch =
    graded.length === items.length &&
    items.every((p) => comparable(items[0], p));
  return (
    <div className="breakdown">
      {items.length > graded.length && (
        <p className="notice">
          Missing estimates are shown as unavailable and excluded from
          calculations.
        </p>
      )}
      {canSwitch && (
        <Swap key={items.map((p) => p.id).join("-")} items={items} />
      )}
      {units.map((unit) => {
        const list = graded.filter((p) => p.unit === unit);
        return (
          <section key={unit}>
            <h2>Environmental indicators</h2>
            <p>
              Illustrative values per {unit}. Each chart uses its own scale.
            </p>
            <div className="metrics">
              {metrics.map((m, i) => {
                const max = Math.max(...list.map((p) => p.impact!.values[i]));
                return (
                  <article className={"metric panel tone" + i} key={m.name}>
                    <MetricTitle index={i} />
                    {list.map((p) => (
                      <div key={p.id} className="bars">
                        <div>
                          <span>{p.name}</span>
                          <b>
                            {format(p.impact!.values[i])} {m.unit}
                          </b>
                        </div>
                        {units.length === 1 && (
                          <div className="gauge">
                            <span
                              style={{
                                width: (p.impact!.values[i] * 100) / max + "%",
                              }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
