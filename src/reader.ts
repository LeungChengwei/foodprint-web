import { parseLabel } from "./label";

export async function identify(
  images: string[],
  signal: AbortSignal,
  report: (s: string) => void,
) {
  const { createWorker, OEM, PSM } = await import("tesseract.js");
  signal.throwIfAborted();
  const base = new URL("./reader/", document.baseURI).href;
  let page = 1;
  const worker = await createWorker("eng", OEM.LSTM_ONLY, {
    workerPath: base + "worker.min.js",
    corePath: base + "core.js",
    langPath: base,
    workerBlobURL: false,
    cacheMethod: "none",
    logger: (m) => {
      if (m.status === "recognizing text")
        report(
          "Reading photo " +
            page +
            " of " +
            images.length +
            " · " +
            Math.round(m.progress * 100) +
            "%",
        );
    },
    errorHandler: () => {},
  });
  const stop = () => void worker.terminate();
  signal.addEventListener("abort", stop, { once: true });
  try {
    signal.throwIfAborted();
    await worker.setParameters({
      tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
      user_defined_dpi: "300",
    });
    const pages: string[] = [];
    for (const img of images) {
      signal.throwIfAborted();
      const { data } = await worker.recognize(img);
      pages.push(data.text.trim());
      page++;
    }
    return parseLabel(pages.join("\n\n"));
  } finally {
    signal.removeEventListener("abort", stop);
    stop();
  }
}
