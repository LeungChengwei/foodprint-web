import {
  Scale,
  ScanLine,
  Trash2,
  Search,
  RefreshCw,
  RotateCcw,
  History,
  ChevronRight,
  Plus,
} from "lucide-react";
import { products, alternatives, type Product } from "./catalog";
import { Back, Badge, Pack, Grid } from "./main";
import { ComparisonCharts, Warning } from "./impact";

export function Compare({
  ids,
  update,
  choose,
  recent,
}: {
  ids: number[];
  update: (ids: number[]) => void;
  choose: (p: Product, slot: number) => void;
  recent: number[];
}) {
  const first = ids.indexOf(-1);
  const list = ids.filter((id) => id >= 0).map((id) => products[id]);
  const suggestions = list.length
    ? alternatives(list[0], recent)
        .filter((p) => !ids.includes(p.id))
        .slice(0, 4)
    : [];
  const previous = recent
    .filter((i) => !ids.includes(i))
    .map((i) => products[i]);
  return (
    <section className="compare">
      <Back />
      <div className="row">
        <h1>Compare products</h1>
        {list.length > 0 && (
          <button className="link" onClick={() => update([-1, -1])}>
            <RotateCcw size={16} /> Start over
          </button>
        )}
      </div>
      <div className="qty">
        <div>
          <h3>How many products?</h3>
          <small>Scan one at a time or choose from the catalogue.</small>
        </div>
        <div role="group" aria-label="Product count">
          {[2, 3, 4].map((n) => (
            <button
              key={n}
              aria-pressed={n === ids.length}
              onClick={() => update([...ids, ...Array(4).fill(-1)].slice(0, n))}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
      <Warning items={list} />
      <div className={"slots size" + ids.length}>
        {ids.map((id, i) => {
          const p = products[id];
          return (
            <article className={"slot panel" + (!p ? " vacant" : "")} key={i}>
              {p ? (
                <>
                  <div className="art" style={{ backgroundColor: p.tint }}>
                    <Pack p={p} />
                    <Badge p={p} />
                  </div>
                  <div className="slotBody">
                    <h3>{p.name}</h3>
                    <small>
                      {p.category} · {p.size}
                    </small>
                    {p.grade ? (
                      <a className="link" href={"#about/" + p.id + "/compare"}>
                        Grade {p.grade}
                        <ChevronRight size={15} />
                      </a>
                    ) : (
                      <small>No grade available</small>
                    )}
                    <div className="controls">
                      <a href={"#products/" + i} className="link">
                        <RefreshCw /> Replace
                      </a>
                      <a
                        aria-label={"Rescan " + p.name}
                        title="Rescan"
                        href={"#scan/" + i}
                      >
                        <ScanLine />
                      </a>
                      <button
                        aria-label={"Remove " + p.name}
                        title="Remove"
                        onClick={() =>
                          update(ids.map((n, j) => (j === i ? -1 : n)))
                        }
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="slotNumber">
                    <Plus />
                  </div>
                  <h3>Product {i + 1}</h3>
                  <a className="button small" href={"#scan/" + i}>
                    <ScanLine /> Scan
                  </a>
                  <a className="link" href={"#products/" + i}>
                    <Search size={17} /> Browse
                  </a>
                </>
              )}
            </article>
          );
        })}
      </div>
      {first >= 0 ? (
        <>
          <div className="nextStep">
            <div>
              <span className="over">
                {list.length} of {ids.length} added
              </span>
              <div className="progress">
                {ids.map((id, i) => (
                  <i className={id >= 0 ? "filled" : ""} key={i} />
                ))}
              </div>
            </div>
            <a href={"#scan/" + first} className="button">
              <ScanLine />
              Scan product {first + 1} of {ids.length}
            </a>
          </div>
          {!!suggestions.length && (
            <>
              <h2>Similar to {list[0].name}</h2>
              <p>Choose a sample to add it to your comparison.</p>
              <Grid items={suggestions} choose={(p) => choose(p, first)} />
            </>
          )}
          {!!previous.length && (
            <>
              <h2 className="recentHeading">
                <History /> Recently viewed
              </h2>
              <p>Select a previous product to fill the next space.</p>
              <Grid items={previous} choose={(p) => choose(p, first)} />
            </>
          )}
        </>
      ) : (
        <>
          <div className="completed">
            <Scale size={19} /> Comparison complete · Illustrative results
          </div>
          <ComparisonCharts items={list} />
        </>
      )}
    </section>
  );
}
