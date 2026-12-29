import { Printer, Download, ScanLine } from "lucide-react";
import { products } from "./catalog";
import { sheet } from "./sheet";
import { Back, Pack } from "./main";
export function SampleSheet({ suffix }: { suffix: string }) {
  return (
    <section className="samples">
      <Back to={suffix ? "upload" + suffix : "help"}>
        {suffix ? "Back to scan" : "How it works"}
      </Back>
      <div className="row">
        <h1>Sample labels</h1>
        <button className="button small" onClick={() => window.print()}>
          <Printer /> Print
        </button>
      </div>
      <p>
        Try the label reader with these fictional foods. Download a label or
        print the sheet and photograph the text. Each scan reads the image on
        this device.
      </p>
      <a
        href="./FoodPrint-labels.zip"
        download
        className="button outline small"
      >
        <Download /> Download test kit
      </a>
      <div className="labelGrid">
        {products.map((p) => (
          <article className="panel" key={p.id}>
            <div className="mini">
              <Pack p={p} />
              <div>
                <h3>{p.name}</h3>
                <small>
                  {p.brand} · {p.size}
                </small>
              </div>
            </div>
            <img loading="lazy" src={sheet(p)} alt={p.name + " sample label"} />
            <div className="row">
              <a
                className="button small"
                href={"#upload" + (suffix || "/demo") + "/" + p.id}
              >
                <ScanLine /> Read label
              </a>
              <a className="link" download={p.name + ".png"} href={sheet(p)}>
                <Download size={17} /> Save
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
