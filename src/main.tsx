import { useState, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ScanLine,
  Upload,
  Search,
  ChevronRight,
  ChevronDown,
  Scale,
  History,
  CircleHelp,
  House,
  Grid2X2,
  Leaf,
  RefreshCw,
  Plus,
  Info,
  Check,
  Camera,
  Trash2,
  RotateCcw,
  Printer,
} from "lucide-react";
import {
  categories,
  products,
  find,
  search,
  restore,
  remember,
  letters,
  comparable,
  type Product,
} from "./catalog";
import { Scanner } from "./scanner";
import { SampleSheet } from "./samples";
import "./style.css";

const routes = [
  "home",
  "products",
  "recent",
  "scan",
  "upload",
  "compare",
  "item",
  "about",
  "help",
  "samples",
];
const readRoute = () => location.hash.slice(1).split("/");
function useList(key: string) {
  const [list, set] = useState<number[]>(() => restore(key));
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(list));
    } catch {}
  }, [key, list]);
  return [list, set] as const;
}
function Logo() {
  return (
    <a href="#home" className="logo">
      <img src="./leaf.svg" width="36" height="36" alt="" />
      FoodPrint
    </a>
  );
}
function Header({ page }: { page: string }) {
  const tab = page === "item" || page === "about" ? "products" : page;
  return (
    <header>
      <div className="shell top">
        <Logo />
        <nav aria-label="Main">
          {(
            [
              ["home", "Home", House],
              ["products", "Products", Grid2X2],
              ["compare", "Compare", Scale],
              ["recent", "Recent", History],
            ] as const
          ).map(([key, t, I]) => (
            <a
              key={key}
              href={"#" + key}
              aria-current={key === tab ? "page" : undefined}
            >
              <I size={19} />
              {t}
            </a>
          ))}
        </nav>
        <a className="guide" href="#help">
          <CircleHelp size={18} />
          How it works
        </a>
      </div>
    </header>
  );
}
export function Back({
  to = "home",
  children = "Home",
}: {
  to?: string;
  children?: ReactNode;
}) {
  return (
    <a href={"#" + to} className="back">
      <ArrowLeft size={17} />
      {children}
    </a>
  );
}
export function Pack({ p }: { p: Product }) {
  return (
    <span
      className="pack"
      role="img"
      aria-label={p.name + " packaging"}
      style={{
        backgroundImage: "url(./packs" + Math.floor(p.id / 16) + ".webp)",
        backgroundPosition:
          ((p.id % 4) * 100) / 3 +
          "% " +
          ((Math.floor(p.id / 4) % 4) * 100) / 3 +
          "%",
      }}
    />
  );
}
function Badge({ p }: { p: Product }) {
  return (
    <span
      aria-label={p.grade ? "Climate grade " + p.grade : "Not graded"}
      className={"badge " + p.grade}
    >
      {p.grade || "–"}
    </span>
  );
}
function ScaleBar({ p }: { p: Product }) {
  return (
    <div
      className="meter"
      aria-label={"Climate grade " + p.grade + " on a scale from A to E"}
    >
      <div className="bands">
        {letters.map((g) => (
          <span className={g + (p.grade === g ? " selected" : "")} key={g}>
            {g}
          </span>
        ))}
      </div>
      <div className="directions">
        <span>Lower impact</span>
        <span>Higher impact</span>
      </div>
    </div>
  );
}
function Grid({
  items,
  choose,
}: {
  items: Product[];
  choose: (p: Product) => void;
}) {
  return (
    <div className="grid">
      {items.map((p) => (
        <button className="tile" key={p.id} onClick={() => choose(p)}>
          <div className="art" style={{ backgroundColor: p.tint }}>
            <Pack p={p} />
            <Badge p={p} />
          </div>
          <div className="tiletext">
            <div>
              <strong>{p.name}</strong>
              <small>
                {p.brand} · {p.size}
              </small>
            </div>
            <ChevronRight size={18} />
          </div>
        </button>
      ))}
    </div>
  );
}
function Section({
  title,
  to,
  label,
}: {
  title: string;
  to: string;
  label: string;
}) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      <a className="link" href={"#" + to}>
        {label}
        <ArrowRight size={17} />
      </a>
    </div>
  );
}
type Pick = { choose: (p: Product) => void };
function Home({ choose, recent }: Pick & { recent: number[] }) {
  const example = [products[0], products[1], products[3], products[2]];
  return (
    <div className="landing">
      <section className="hero">
        <div className="hero-text">
          <span className="over">
            <Leaf size={16} /> Food impact scanner · Demo
          </span>
          <h1>
            Know your food’s
            <br />
            <em>climate impact.</em>
          </h1>
          <p>
            Scan a food label or explore sample products to see how their
            climate grades compare.
          </p>
          <div className="actions">
            <a className="button" href="#scan">
              <ScanLine />
              Scan a product
            </a>
            <a className="button soft" href="#upload">
              <Upload />
              Upload a photo
            </a>
          </div>
          <a className="look" href="#products">
            <Search size={17} /> Search by name
          </a>
        </div>
        <div className="visual">
          <div className="aura" />
          <div className="focus">
            <i />
            <i />
            <i />
            <i />
          </div>
          <img
            src="./groceries.webp"
            fetchPriority="high"
            alt="An oat milk carton, a pouch of granola and a pot of yogurt"
          />
        </div>
      </section>
      <section>
        <Section
          title={recent.length ? "Recently viewed" : "Explore sample products"}
          to={recent.length ? "recent" : "products"}
          label="View all"
        />
        <Grid
          items={
            recent.length ? recent.slice(0, 4).map((i) => products[i]) : example
          }
          choose={choose}
        />
      </section>
      {recent.length > 0 && (
        <section>
          <Section
            title="Explore sample products"
            to="products"
            label="View all"
          />
          <Grid items={example} choose={choose} />
        </section>
      )}
      <aside className="how">
        <div>
          <h2>How it works</h2>
          <a className="link" href="#help">
            Read the guide <ArrowUpRight size={16} />
          </a>
        </div>
        <div>
          <ScanLine />
          <b>Find a food</b>
          <p>Scan a sample label or search the catalogue.</p>
        </div>
        <div>
          <Leaf />
          <b>Check the grade</b>
          <p>A means lower climate impact and E means higher.</p>
        </div>
        <div>
          <Scale />
          <b>Compare two</b>
          <p>See how similar foods compare on the same scale.</p>
        </div>
      </aside>
    </div>
  );
}
function Browse({
  choose,
  suffix,
  held,
}: { suffix: string; held?: Product } & Pick) {
  const [term, set] = useState(""),
    [group, filter] = useState("");
  const list = search(term).filter(
    (p) => (!group || group === p.category) && held !== p,
  );
  return (
    <section>
      <Back to={suffix ? "compare" : "home"}>
        {suffix ? "Comparison" : "Home"}
      </Back>
      <div className="row">
        <h1>{suffix ? "Choose a product" : "Explore products"}</h1>
        <a className="button small" href={"#scan" + suffix}>
          <ScanLine /> Scan
        </a>
      </div>
      {held ? (
        <p>
          Comparing with <b>{held.name}</b>. Select another product from{" "}
          {held.category.toLowerCase()} to compare grades.
        </p>
      ) : (
        <p>
          Explore the sample catalogue. All climate values are illustrative.
        </p>
      )}
      <div className="searchbar">
        <Search />
        <input
          type="search"
          placeholder="Product, brand or barcode"
          aria-label="Search by product, brand or barcode"
          value={term}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <div className="filters">
        {["", ...categories].map((c) => (
          <button key={c} aria-pressed={group === c} onClick={() => filter(c)}>
            {c || "All"}
          </button>
        ))}
      </div>
      <p className="count" aria-live="polite">
        {list.length} {list.length === 1 ? "product" : "products"}
      </p>
      {list.length ? (
        <Grid items={list} choose={choose} />
      ) : (
        <Empty
          title="No matching products"
          text="Check the spelling or try a different category."
        >
          <button
            className="button"
            onClick={() => {
              set("");
              filter("");
            }}
          >
            Clear search
          </button>
        </Empty>
      )}
    </section>
  );
}
function Empty({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <div className="empty panel">
      <Search size={32} />
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
function Recent({
  recent,
  choose,
  clear,
}: Pick & { recent: number[]; clear: () => void }) {
  return (
    <section>
      <Back />
      <div className="row">
        <h1>Recently viewed</h1>
        {!!recent.length && (
          <button className="link" onClick={clear}>
            <Trash2 size={16} />
            Clear
          </button>
        )}
      </div>
      <p>
        Up to eight products are kept in this tab. Your photos are never saved.
      </p>
      {recent.length ? (
        <Grid items={recent.map((i) => products[i])} choose={choose} />
      ) : (
        <Empty
          title="No recent products"
          text="Scan a label or open a sample product to get started."
        >
          <a className="button" href="#products">
            Browse products
          </a>
        </Empty>
      )}
    </section>
  );
}
function Measure({ p }: { p: Product }) {
  return p.value !== null ? (
    <span className="measure">
      <b>{p.value.toFixed(2)}</b> kg CO₂e per {p.unit}
    </span>
  ) : (
    <span>No estimate available</span>
  );
}
function Result({
  p,
  source,
  previous,
  pair,
}: {
  p: Product;
  source: string;
  previous?: Product;
  pair: (ids: number[]) => void;
}) {
  return (
    <section>
      <Back to={source}>
        {source === "compare"
          ? "Comparison"
          : source === "recent"
            ? "Recent"
            : "Products"}
      </Back>
      <div className="result panel">
        <div className="picture" style={{ backgroundColor: p.tint }}>
          <Pack p={p} />
        </div>
        <div className="info">
          <span className="over">
            {p.brand} · {p.size}
          </span>
          <h1>{p.name}</h1>
          {p.grade ? (
            <>
              <h3>Climate impact</h3>
              <p className="sub">
                Estimated greenhouse gas emissions · Demo data
              </p>
              <ScaleBar p={p} />
              <p className="caption">
                Grade <b>{p.grade}</b> within <b>{p.category.toLowerCase()}</b>,
                per {p.unit}.
              </p>
              <a className="line" href={"#about/" + p.id + "/" + source}>
                <Info size={18} /> About this grade <ChevronRight size={17} />
              </a>
            </>
          ) : (
            <>
              <h2>Grade unavailable</h2>
              <p>
                This pack is in our catalogue, but it has no climate estimate
                yet. Try another product.
              </p>
            </>
          )}
          <div className="stack">
            {p.grade && (
              <button className="button" onClick={() => pair([p.id])}>
                <Scale />
                Compare with another
              </button>
            )}
            {p.grade && previous?.grade && previous !== p && (
              <button
                className="button outline"
                onClick={() => pair([previous.id, p.id])}
              >
                Compare with {previous.name}
              </button>
            )}
            <a className={"button " + (p.grade ? "plain" : "")} href="#scan">
              <ScanLine />
              Scan another product
            </a>
          </div>
        </div>
      </div>
      <section>
        <Section
          title="In the same category"
          label="All products"
          to="products"
        />
        <Grid
          items={products
            .filter((x) => x.group === p.group && x !== p)
            .slice(0, 4)}
          choose={(x) => {
            location.hash = "item/" + x.id;
          }}
        />
      </section>
    </section>
  );
}
function About({ p, source }: { p: Product; source: string }) {
  return (
    <section className="narrow">
      <Back to={"item/" + p.id + "/" + source}>{p.name}</Back>
      <h1>About this grade</h1>
      <article className="panel reading">
        <div className="mini">
          <Pack p={p} />
          <div>
            <h2>{p.name}</h2>
            <p>
              {p.brand} · {p.size}
            </p>
          </div>
          <Badge p={p} />
        </div>
        <h3>Illustrative footprint</h3>
        <Measure p={p} />
        <p>
          CO₂e means carbon dioxide equivalent. It expresses the warming effect
          of different greenhouse gases in a common unit. The value covers{" "}
          {p.unit} of food, not the whole pack.
        </p>
        <h3>How to read the scale</h3>
        <ScaleBar p={p} />
        <p>
          Only compare grades within {p.category.toLowerCase()}. A indicates
          lower climate impact and E indicates higher impact. The grade says
          nothing about nutrition or health.
        </p>
        <details>
          <summary>
            Example grade ranges <ChevronDown />
          </summary>
          <p>
            Each lower bound is included. Values are in kg CO₂e per {p.unit}.
          </p>
          {letters.map((g, i) => (
            <div key={g} className="range">
              <b>{g}</b>
              {i === 0
                ? "Below " + p.bounds[0].toFixed(3)
                : i === 4
                  ? p.bounds[3].toFixed(3) + " or more"
                  : p.bounds[i - 1].toFixed(3) +
                    " to below " +
                    p.bounds[i].toFixed(3)}
              {g === p.grade && <Check size={16} />}
            </div>
          ))}
        </details>
        <h3>What does the estimate cover?</h3>
        <p>
          This prototype uses fictional values and example thresholds. The label
          reader helps identify a sample product. It does not calculate
          emissions from your photo.
        </p>
        <p>
          A full life cycle assessment can account for ingredients, production,
          transport and packaging. No verified life cycle data, water use or
          land use figures are included in this demo.
        </p>
        <a className="button" href={"#item/" + p.id + "/" + source}>
          Back to product
        </a>
      </article>
    </section>
  );
}
function Compare({ ids, reset }: { ids: number[]; reset: () => void }) {
  const [a, b] = ids.map((i) => products[i]);
  const same = a && b && comparable(a, b);
  return (
    <section className="compare narrow">
      <Back />
      <div className="row">
        <h1>Compare products</h1>
        {a && (
          <button className="link" onClick={reset}>
            <RotateCcw size={16} />
            Start over
          </button>
        )}
      </div>
      <p>
        Choose two products in the same category to compare their climate
        impact.
      </p>
      <div className="pair">
        {[a, b].map((p, i) => (
          <article className="panel" key={i}>
            {p ? (
              <>
                <div className="art" style={{ backgroundColor: p.tint }}>
                  <Pack p={p} />
                </div>
                <h3>{p.name}</h3>
                <p>
                  {p.brand} · {p.size}
                </p>
                <Badge p={p} />
                <b>{p.grade ? "Climate impact" : "No grade"}</b>
                <small>Within {p.category.toLowerCase()}</small>
                {p.grade && (
                  <a className="link" href={"#about/" + p.id + "/compare"}>
                    Details <ChevronRight size={15} />
                  </a>
                )}
                <a className="button outline small" href={"#products/" + i}>
                  <RefreshCw size={16} />
                  Replace
                </a>
              </>
            ) : (
              <div className="add">
                <Plus />
                <h3>{i ? "Second product" : "First product"}</h3>
                <a className="button small" href={"#products/" + i}>
                  <Search />
                  Browse
                </a>
                <a className="link" href={"#scan/" + i}>
                  <ScanLine size={18} /> Scan
                </a>
              </div>
            )}
          </article>
        ))}
      </div>
      {a && b && (
        <div className="panel reading verdict" aria-live="polite">
          {!same ? (
            <>
              <h3>These grades can’t be compared</h3>
              <p>
                {!a.grade || !b.grade
                  ? "One product is missing a climate grade."
                  : "These products use different category scales. Choose two from the same category."}
              </p>
            </>
          ) : (
            <>
              <h3>
                {a.grade === b.grade
                  ? "Same grade, different estimates"
                  : (a.value! < b.value! ? a : b).name +
                    " has the lower estimate"}
              </h3>
              <p>
                Both grades use the {a.category.toLowerCase()} scale. Compare
                equal quantities, regardless of pack size. Values are
                illustrative.
              </p>
              <details>
                <summary>
                  See the estimates <ChevronDown />
                </summary>
                {[a, b].map((p) => (
                  <div className="range" key={p.id}>
                    {p.name}
                    <Measure p={p} />
                  </div>
                ))}
                <p>
                  Estimated difference per {a.unit}{" "}
                  <b>{Math.abs(a.value! - b.value!).toFixed(2)} kg CO₂e</b>.
                </p>
              </details>
            </>
          )}
        </div>
      )}
      {!a && (
        <button
          className="link"
          onClick={() => {
            location.hash = "products/0";
          }}
        >
          Choose a sample product <ArrowRight size={17} />
        </button>
      )}
    </section>
  );
}
function Help() {
  return (
    <section className="narrow">
      <Back />
      <h1>How it works</h1>
      <article className="panel reading">
        <h2>Compare food at the shelf</h2>
        <p>
          FoodPrint is a research prototype with 32 example products. All
          package designs, climate values and grade ranges are illustrative.
        </p>
        <h3>1. Find a product</h3>
        <p>
          Take a clear photo of a sample label, upload a picture or search by
          name. Include the product name or sample barcode. Ingredients and
          nutrition alone may not uniquely identify a product.
        </p>
        <a className="line" href="#samples">
          <Printer size={18} />
          Printable sample labels
          <ChevronRight size={18} />
        </a>
        <h3>2. Read the grade</h3>
        <p>
          Look for the highlighted letter. A means lower climate impact and E
          means higher within that category. Open “About this grade” for the
          estimate and its limits.
        </p>
        <h3>3. Compare two items</h3>
        <p>
          Choose a second food from the same group. Both estimates use the same
          quantity, even when the packs differ in size. A lower climate grade
          does not indicate better nutrition.
        </p>
        <h3>Where do my photos go?</h3>
        <p>
          Images are processed in this browser and are discarded when you leave
          the scanner. Only product selections stay in this tab. No account is
          needed.
        </p>
        <div className="actions">
          <a className="button" href="#scan">
            <Camera />
            Try scanning
          </a>
          <a className="button outline" href="#products">
            Browse products
          </a>
        </div>
      </article>
    </section>
  );
}
function App() {
  const [path, setPath] = useState(readRoute);
  const [recent, rec] = useList("fp-recent"),
    [pair, setPair] = useList("fp-pair");
  const main = useRef<HTMLElement>(null);
  const [page = "home", arg, from] = path;
  const route = routes.includes(page) ? page : "home";
  const source = ["recent", "products", "compare"].includes(from)
    ? from
    : "products";
  const item = find(arg);
  const slot = arg === "0" || arg === "1" ? Number(arg) : null;
  const suffix = slot === null ? "" : "/" + slot;
  const held = slot === null ? undefined : products[pair[1 - slot]];
  useEffect(() => {
    const go = () => {
      setPath(readRoute());
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    };
    window.addEventListener("hashchange", go);
    setPath((prev) =>
      prev.join("/") === readRoute().join("/") ? prev : readRoute(),
    );
    return () => window.removeEventListener("hashchange", go);
  }, []);
  useEffect(() => {
    if (route === "item" && item) rec((prev) => remember(prev, item.id));
    document.title =
      (route === "item" && item
        ? item.name
        : route[0].toUpperCase() + route.slice(1)) + " · FoodPrint";
  }, [route, item, rec]);
  function pairUp(ids: number[]) {
    setPair(ids);
    location.hash = "compare";
  }
  function choose(p: Product) {
    if (slot !== null) {
      if (held === p) return;
      rec((prev) => remember(prev, p.id));
      pairUp(held ? (slot === 0 ? [p.id, held.id] : [held.id, p.id]) : [p.id]);
    } else
      location.hash = "item/" + p.id + (route === "recent" ? "/recent" : "");
  }
  let screen;
  if (route === "products") screen = <Browse {...{ choose, suffix, held }} />;
  else if (route === "recent")
    screen = <Recent {...{ recent, choose }} clear={() => rec([])} />;
  else if (route === "item" && item)
    screen = (
      <Result
        {...{ p: item, source }}
        pair={pairUp}
        previous={products[recent.find((i) => i !== item.id) ?? -1]}
      />
    );
  else if (route === "about" && item?.grade)
    screen = <About p={item} source={source} />;
  else if (route === "compare")
    screen = <Compare ids={pair} reset={() => setPair([])} />;
  else if (route === "help") screen = <Help />;
  else if (route === "samples") screen = <SampleSheet />;
  else if (route === "scan" || route === "upload")
    screen = (
      <Scanner {...{ choose, suffix, held }} upload={route === "upload"} />
    );
  else screen = <Home {...{ choose, recent }} />;
  return (
    <>
      <Header page={route} />
      <main className="shell" ref={main} tabIndex={-1}>
        <div key={path.join("/")} className="appear">
          {screen}
        </div>
      </main>
      <footer className="shell">
        <Logo />
        <span>Research prototype · Illustrative data only</span>
        <a href="#help">About FoodPrint</a>
        <a href="./licenses.txt" target="_blank" rel="noreferrer">
          Licences
        </a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
