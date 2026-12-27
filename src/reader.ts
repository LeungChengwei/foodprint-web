import { fromLabel, products } from "./catalog";

export async function identify(
  images: string[],
  codeOnly: boolean,
  signal: AbortSignal,
  report: (s: string) => void,
) {
  const { BrowserBarcodeReader } =
    await import("@zxing/library/esm/browser/BrowserBarcodeReader");
  for (const src of images) {
    const reader = new BrowserBarcodeReader();
    try {
      const result = await reader.decodeFromImageUrl(src);
      const code = result.getText().padStart(13, "0");
      return {
        product: products.find((p) => p.barcode === code),
        reason: "unknown",
        code,
      };
    } catch {
      /* A picture of the printed name can be used instead. */
    } finally {
      reader.reset();
    }
  }
  if (codeOnly) return { reason: "blur" };
  signal.throwIfAborted();
  const { createWorker, OEM } = await import("tesseract.js");
  const base = new URL("./reader/", document.baseURI).href;
  const worker = await createWorker("eng", OEM.LSTM_ONLY, {
    workerPath: base + "worker.min.js",
    corePath: base + "core.js",
    langPath: base,
    workerBlobURL: false,
    cacheMethod: "none",
    logger: (m) => {
      if (m.status === "recognizing text")
        report("Reading label · " + Math.round(m.progress * 100) + "%");
    },
    errorHandler: () => {},
  });
  const stop = () => void worker.terminate();
  signal.addEventListener("abort", stop, { once: true });
  try {
    let text = "";
    for (const src of images) {
      signal.throwIfAborted();
      const result = await worker.recognize(src);
      text += " " + result.data.text;
    }
    return {
      product: fromLabel(text),
      reason: text.replace(/[^a-z0-9]/gi, "").length > 3 ? "unknown" : "blur",
    };
  } finally {
    signal.removeEventListener("abort", stop);
    stop();
  }
}
