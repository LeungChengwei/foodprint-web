import {
  mkdirSync,
  copyFileSync,
  readFileSync,
  writeFileSync,
  existsSync,
} from "node:fs";
mkdirSync("public/reader", { recursive: true });
for (const [source, file] of [
  ["tesseract.js/dist/worker.min.js", "worker.min.js"],
  ["tesseract.js-core/tesseract-core-lstm.wasm.js", "core.js"],
  [
    "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
    "eng.traineddata.gz",
  ],
])
  copyFileSync("node_modules/" + source, "public/reader/" + file);
let licenses = "FoodPrint uses these open-source components.\n";
for (const name of [
  "react",
  "react-dom",
  "scheduler",
  "lucide-react",
  "@fontsource-variable/manrope",
  "@fontsource-variable/dm-sans",
  "tesseract.js",
  "tesseract.js-core",
  "@tesseract.js-data/eng",
  "idb-keyval",
  "regenerator-runtime",
  "wasm-feature-detect",
  "ts-custom-error",
]) {
  const dir = "node_modules/" + name + "/";
  if (!existsSync(dir + "package.json")) continue;
  const pkg = JSON.parse(readFileSync(dir + "package.json"));
  const file = [
    "LICENSE",
    "LICENSE.md",
    "LICENSE.txt",
    "LICENSE-MIT.txt",
    "LICENSE-MIT",
  ].find((f) => existsSync(dir + f));
  licenses +=
    "\n" +
    name +
    " " +
    pkg.version +
    " (" +
    pkg.license +
    ")\n" +
    (file
      ? readFileSync(dir + file, "utf8")
      : "https://www.npmjs.com/package/" + name) +
    "\n";
}
writeFileSync("public/licenses.txt", licenses);

// Build local copies of the printable images, without generating canvases on visitors' phones.
import { execFileSync } from "node:child_process";
const kit = "public/FoodPrint-labels.zip";
mkdirSync("public/reader/labels", { recursive: true });
for (let id = 0; id < 32; id++) {
  const pattern = String(id + 1).padStart(2, "0") + "-*.png";
  const data = execFileSync("unzip", ["-p", kit, pattern]);
  writeFileSync("public/reader/labels/" + id + ".png", data);
}
