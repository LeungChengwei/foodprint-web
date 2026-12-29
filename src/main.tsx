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
  Scale,
  History,
  CircleHelp,
  House,
  Grid2X2,
  Leaf,
  Info,
  Camera,
  Trash2,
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
  alternatives,
  type Product,
} from "./catalog";
import { Scanner } from "./scanner";
import { SampleSheet } from "./samples";
import { About, LabelPanel } from "./impact";
import { Compare } from "./compare";
import "./style.css";
import "./v2.css";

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
export function Badge({ p }: { p: Product }) {
  return (
    <span
      aria-label={p.grade ? "Environmental grade " + p.grade : "Not graded"}
      className={"badge " + p.grade}
    >
      {p.grade || "–"}
    </span>
  );
}
export function ScaleBar({ p }: { p: Product }) {
  return (
    <div
      className="meter"
      aria-label={"Environmental grade " + p.grade + " on a scale from A to E"}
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
export function Grid({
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
            Explore your
            <br />
            <em>food’s footprint.</em>
          </h1>
          <p>
            Scan ingredients and nutrition facts. Compare the environmental
            impact of 32 sample foods.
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
          <div className="heroLinks">
            <a className="look" href="#products">
              <Search size={17} /> Search by name
            </a>
            <a href="#samples" className="look">
              <Printer size={17} /> Try sample labels
            </a>
          </div>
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
          <p>Read a label or search the catalogue.</p>
        </div>
        <div>
          <Leaf />
          <b>Check the grade</b>
          <p>A means lower impact and E means higher within a category.</p>
        </div>
        <div>
          <Scale />
          <b>Compare up to four</b>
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
  excluded,
}: { suffix: string; held?: Product; excluded: number[] } & Pick) {
  const [term, set] = useState(""),
    [group, filter] = useState<string>(held?.category || "");
  const list = search(term).filter(
    (p) => (!group || group === p.category) && !excluded.includes(p.id),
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
          Demo grades run from A to E within each category. Only compare grades
          for similar foods.
        </p>
      )}
      <div className="searchbar">
        <Search />
        <input
          type="search"
          placeholder="Product or brand"
          aria-label="Search by product or brand"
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
              <h3>Environmental impact</h3>
              <p className="sub">Four environmental indicators · Demo data</p>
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
                This sample has no environmental estimate yet. Try another
                product.
              </p>
            </>
          )}
          <div className="stack">
            {p.grade && (
              <button className="button" onClick={() => pair([p.id])}>
                <Scale />
                Compare products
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
          <LabelPanel p={p} />
        </div>
      </div>
      {alternatives(p).length > 0 && (
        <section>
          <Section
            title="In the same category"
            label="All products"
            to="products"
          />
          <Grid
            items={alternatives(p).slice(0, 4)}
            choose={(x) => {
              location.hash = "item/" + x.id;
            }}
          />
        </section>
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
          package designs, environmental values and grade ranges are
          illustrative.
        </p>
        <h3>1. Read a food label</h3>
        <p>
          Photograph the English ingredients and nutrition panels together or
          separately. Crop and rotate if needed. Check the text, decimal points
          and units. You can correct a reading before confirming a sample.
        </p>
        <a className="line" href="#samples">
          <Printer size={18} /> Printable sample labels{" "}
          <ChevronRight size={18} />
        </a>
        <h3>2. Check the grade</h3>
        <p>
          A shows lower environmental impact and E shows higher impact within
          one category. Each example grade combines emissions, land use, water
          stress and eutrophication potential. It does not measure nutrition.
          Unknown foods stay ungraded.
        </p>
        <h3>3. Compare up to four foods</h3>
        <p>
          Choose a number, then scan or browse for each food. Only compare
          grades within one group. Compare absolute emissions on the same basis.
          We use 100 ml for milk drinks and 100 g for other foods.
        </p>
        <h3>Where do the numbers come from?</h3>
        <p>
          In this demo, the reader extracts text from your photos. A confirmed
          match opens a fictional example. No live environmental calculation
          takes place.
        </p>
        <p>
          The planned FoodPrint workflow will use product information and
          AI-assisted modelling to identify ingredients and estimate their
          proportions. It will link them to published life cycle inventory data
          and calculate environmental impacts through life cycle assessment
          (LCA). These estimates are not independently certified environmental
          ratings.
        </p>
        <details>
          <summary>Methods and references</summary>
          <p>
            We adapted food types from{" "}
            <a
              href="https://fdc.nal.usda.gov/food-search/?type=Branded"
              target="_blank"
              rel="noreferrer"
            >
              USDA FoodData Central
            </a>
            . A shopping group can include several food types, such as dairy
            milk and plant-based milk. FoodPrint defines its own example grade
            groups.
          </p>
          <p>
            The four measures are inspired by{" "}
            <a
              href="https://doi.org/10.1073/pnas.2120584119"
              target="_blank"
              rel="noreferrer"
            >
              Clark et al. (2022)
            </a>
            . We set illustrative limits for each category, scale the four
            measures and give each a 25% weight. See About this grade for the
            calculation. All limits and grades are provisional.
          </p>
        </details>
        <h3>Where do my photos go?</h3>
        <p>
          Images are processed in this browser and are discarded when you leave
          the scanner. Only recent and selected sample IDs are kept in this tab.
          No account is needed.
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
  const [recent, rec] = useList("fp-recent");
  const [pair, setPair] = useState<number[]>(() => {
    try {
      const ids = JSON.parse(sessionStorage.getItem("fp-comparison") || "null");
      if (
        Array.isArray(ids) &&
        ids.length >= 2 &&
        ids.length <= 4 &&
        ids.every(
          (n, i) =>
            n === -1 ||
            (Number.isInteger(n) && products[n] && ids.indexOf(n) === i),
        )
      )
        return ids;
    } catch {}
    return [-1, -1];
  });
  useEffect(() => {
    try {
      sessionStorage.setItem("fp-comparison", JSON.stringify(pair));
    } catch {}
  }, [pair]);
  const main = useRef<HTMLElement>(null);
  const [page = "home", arg, from] = path;
  const route = routes.includes(page) ? page : "home";
  const source = ["recent", "products", "compare"].includes(from)
    ? from
    : "products";
  const item = find(arg);
  const slot =
    /^[0-3]$/.test(arg) && Number(arg) < pair.length ? Number(arg) : null;
  const suffix = slot === null ? "" : "/" + slot;
  const excluded =
    slot === null ? [] : pair.filter((id, i) => i !== slot && id >= 0);
  const held = products[excluded[0]];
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
    setPair(ids.length < 2 ? [ids[0], -1] : ids);
    if (route === "compare") window.scrollTo(0, 0);
    location.hash = "compare";
  }
  function choose(p: Product, at = slot) {
    if (at !== null) {
      if (pair.some((id, i) => i !== at && id === p.id)) return;
      rec((prev) => remember(prev, p.id));
      pairUp(pair.map((id, i) => (i === at ? p.id : id)));
    } else
      location.hash = "item/" + p.id + (route === "recent" ? "/recent" : "");
  }
  const nextSlot = pair.findIndex((id, i) => i !== slot && id < 0);
  function continueScan(p: Product) {
    if (slot === null || nextSlot === -1 || excluded.includes(p.id)) return;
    setPair(pair.map((id, i) => (i === slot ? p.id : id)));
    rec((prev) => remember(prev, p.id));
    location.hash = "scan/" + nextSlot;
  }
  let screen;
  if (route === "products")
    screen = <Browse {...{ choose, suffix, held, excluded }} />;
  else if (route === "recent")
    screen = <Recent {...{ recent, choose }} clear={() => rec([])} />;
  else if (route === "item" && item)
    screen = (
      <Result
        {...{ p: item, source }}
        pair={pairUp}
        previous={alternatives(item, recent)[0]}
      />
    );
  else if (route === "about" && item?.grade)
    screen = <About p={item} source={source} />;
  else if (route === "compare")
    screen = (
      <Compare ids={pair} update={setPair} choose={choose} recent={recent} />
    );
  else if (route === "help") screen = <Help />;
  else if (route === "samples") screen = <SampleSheet suffix={suffix} />;
  else if (route === "scan" || route === "upload")
    screen = (
      <Scanner
        {...{ choose, suffix }}
        total={pair.length}
        selected={excluded}
        next={slot !== null && nextSlot !== -1 ? continueScan : undefined}
        example={
          arg === "demo" ? find(from) : slot !== null ? find(from) : undefined
        }
        upload={route === "upload"}
      />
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
