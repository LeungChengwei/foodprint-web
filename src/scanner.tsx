import { useState, useEffect, useRef } from "react";
import {
  Camera,
  Upload,
  ScanLine,
  ImagePlus,
  Trash2,
  RefreshCw,
  Search,
  ShieldCheck,
  Check,
  AlertCircle,
  Crop,
  RotateCw,
  ChevronDown,
  LoaderCircle,
} from "lucide-react";
import { products, type Product } from "./catalog";
import { Back, Pack } from "./main";
import { sampleMatch, type LabelRead } from "./label";
import { nutrients } from "./data";
import { sheet } from "./sheet";
const errors = {
  limit: [
    "Too many photos",
    "Choose up to two photos in total, or one replacement.",
  ],
  denied: [
    "Camera permission needed",
    "Allow camera access in your browser settings or upload a photo instead.",
  ],
  missing: [
    "Camera unavailable",
    "Try opening this page in your phone browser or choose an image below.",
  ],
  camera: [
    "Camera could not start",
    "Close other apps using the camera and try again.",
  ],
  format: [
    "Unable to open this image",
    "Choose a valid JPG, PNG or WebP file up to 15 MB.",
  ],
  blur: [
    "Couldn’t read the label",
    "Keep the pack steady, avoid glare and capture the nutrition and ingredient panels.",
  ],
  error: [
    "Reader unavailable",
    "Check your connection and try again. You can still search by name.",
  ],
};
type Problem = keyof typeof errors;
function picture(
  src: HTMLVideoElement | HTMLImageElement,
  w: number,
  h: number,
) {
  if (!w || !h) throw Error();
  const canvas = document.createElement("canvas");
  const ratio = Math.min(
    2400 / Math.max(w, h),
    Math.max(1, Math.min(2, 1100 / Math.max(w, h))),
  );
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL();
}

async function transform(url: string, rotate = false, inset = [0, 0, 0, 0]) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const w = img.naturalWidth,
    h = img.naturalHeight;
  const [l, r, t, b] = inset.map((n) => n / 100);
  const cw = Math.round(w * (1 - l - r)),
    ch = Math.round(h * (1 - t - b));
  const canvas = document.createElement("canvas");
  canvas.width = rotate ? ch : cw;
  canvas.height = rotate ? cw : ch;
  const ctx = canvas.getContext("2d")!;
  if (rotate) {
    ctx.translate(ch, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.drawImage(img, w * l, h * t, cw, ch, 0, 0, cw, ch);
  return canvas.toDataURL();
}
function Review({
  label,
  edit,
  choose,
  selected,
  retry,
  suffix,
  next,
}: {
  label: LabelRead;
  edit: (l: LabelRead) => void;
  choose: (p: Product) => void;
  selected: number[];
  retry: () => void;
  suffix: string;
  next?: (p: Product) => void;
}) {
  const product = sampleMatch(label),
    duplicate = product && selected.includes(product.id);
  const count = label.values.filter(Boolean).length;
  return (
    <>
      <p>
        Check decimal points, units and the serving basis against your photos.
        Edit any field. Missing entries stay blank.
      </p>
      <label className="field">
        Ingredients
        <textarea
          rows={4}
          value={label.ingredients}
          placeholder="Not detected"
          onChange={(e) => edit({ ...label, ingredients: e.target.value })}
        />
      </label>
      <label className="field">
        Measurement basis
        <input
          value={label.basis}
          placeholder="Not detected"
          onChange={(e) => edit({ ...label, basis: e.target.value })}
        />
      </label>
      <div className="row">
        <h3>Nutrition</h3>
        <small>{count} of 7 fields</small>
      </div>
      <div className="nutriFields">
        {nutrients.map((name, i) => (
          <label className="field" key={name}>
            {name}
            <input
              value={label.values[i]}
              placeholder="Not detected"
              onChange={(e) =>
                edit({
                  ...label,
                  values: label.values.map((x, j) =>
                    j === i ? e.target.value : x,
                  ),
                })
              }
            />
          </label>
        ))}
      </div>
      <details>
        <summary>
          Original scan text <ChevronDown size={18} />
        </summary>
        <pre>{label.raw || "No legible text"}</pre>
      </details>
      <div aria-live="polite" className="match">
        {product ? (
          <>
            <div className="mini">
              <Pack p={product} />
              <div>
                <small>Possible sample match</small>
                <h3>{product.name}</h3>
                <small>
                  {product.brand} · {product.size}
                </small>
              </div>
            </div>
            <p>
              {duplicate
                ? "Already selected. Choose a different product."
                : product.grade
                  ? "Confirm this sample to see its illustrative grade. The result comes from the sample catalogue."
                  : "This sample has no environmental grade."}
            </p>
            {!duplicate && next && (
              <button className="button" onClick={() => next(product)}>
                <ScanLine /> Add and scan next
              </button>
            )}
            {!duplicate && (
              <button
                className={next ? "button outline" : "button"}
                onClick={() => choose(product)}
              >
                <Check />
                {suffix ? "Add to comparison" : "Confirm sample"}
              </button>
            )}
          </>
        ) : (
          <>
            <h3>No verified sample match</h3>
            <p>
              {!label.ingredients || !label.basis || count < 6
                ? "Check both panels and add missing details."
                : "These details do not match a sample label."}{" "}
              No grade is available for an unfamiliar label.
            </p>
          </>
        )}
      </div>
      <button className="button outline" onClick={retry}>
        <RefreshCw /> Review photos
      </button>
    </>
  );
}
export function Scanner({
  upload,
  choose,
  suffix,
  selected,
  total,
  example,
  next,
}: {
  upload: boolean;
  choose: (p: Product) => void;
  suffix: string;
  selected: number[];
  total: number;
  example?: Product;
  next?: (p: Product) => void;
}) {
  const [live, setLive] = useState(!upload),
    [ready, setReady] = useState(false),
    [attempt, retry] = useState(0);
  const [pictures, setPics] = useState<string[]>(() =>
    example ? [sheet(example)] : [],
  );
  const [review, show] = useState<LabelRead>();
  const [crop, cropAt] = useState<number>();
  const [inset, adjust] = useState([0, 0, 0, 0]);
  const replace = useRef<number | undefined>(undefined);
  const [error, warn] = useState<Problem | null>(null),
    [busy, progress] = useState("");
  const video = useRef<HTMLVideoElement>(null),
    input = useRef<HTMLInputElement>(null);
  const abort = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      abort.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (!live) return;
    let mounted = true,
      stream: MediaStream | undefined;
    const stop = () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        warn("missing");
        setLive(false);
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1600 },
            height: { ideal: 1200 },
          },
          audio: false,
        });
        if (!mounted || !video.current) {
          stop();
          return;
        }
        video.current.srcObject = stream;
        await video.current.play();
        if (mounted) setReady(true);
      } catch (e) {
        if (!mounted) return;
        const name = (e as Error).name;
        warn(
          name === "NotAllowedError"
            ? "denied"
            : name === "NotFoundError"
              ? "missing"
              : "camera",
        );
        setLive(false);
      }
    }
    const hide = () => {
      if (document.hidden) {
        stop();
        setLive(false);
        setReady(false);
      }
    };
    document.addEventListener("visibilitychange", hide);
    void start();
    return () => {
      mounted = false;
      stop();
      document.removeEventListener("visibilitychange", hide);
    };
  }, [live, attempt]);
  function openCamera(i?: number) {
    replace.current = i;
    warn(null);
    show(undefined);
    setReady(false);
    setLive(true);
    retry((n) => n + 1);
  }
  function reset() {
    abort.current?.abort();
    replace.current = undefined;
    setPics([]);
    warn(null);
    show(undefined);
    progress("");
    setLive(false);
    setReady(false);
    cropAt(undefined);
  }
  function add(urls: string[]) {
    const i = replace.current;
    setPics((old) =>
      i === undefined
        ? [...old, ...urls].slice(0, 2)
        : old.map((x, j) => (j === i ? urls[0] : x)),
    );
    setLive(false);
    setReady(false);
    warn(null);
    show(undefined);
    replace.current = undefined;
  }
  function select(i?: number) {
    replace.current = i;
    input.current?.click();
  }
  async function readFiles(files: File[]) {
    if (!files.length) return;
    if (
      files.length > (replace.current === undefined ? 2 - pictures.length : 1)
    ) {
      warn("limit");
      return;
    }
    progress("Opening photos…");
    try {
      const imgs = [];
      for (const f of files) {
        if (
          !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
          f.size > 15 * 1024 * 1024
        )
          throw Error();
        const url = URL.createObjectURL(f);
        try {
          const img = new Image();
          img.src = url;
          await img.decode();
          imgs.push(picture(img, img.naturalWidth, img.naturalHeight));
        } finally {
          URL.revokeObjectURL(url);
        }
      }
      add(imgs);
    } catch {
      warn("format");
    } finally {
      progress("");
    }
  }
  function snap() {
    const v = video.current!;
    try {
      add([picture(v, v.videoWidth, v.videoHeight)]);
    } catch {
      warn("camera");
    }
  }
  async function change(i: number, rotate: boolean) {
    try {
      const newUrl = await transform(
        pictures[i],
        rotate,
        rotate ? undefined : inset,
      );
      setPics((prev) => prev.map((url, n) => (n === i ? newUrl : url)));
      cropAt(undefined);
      warn(null);
    } catch {
      warn("format");
    }
  }
  async function check() {
    warn(null);
    progress("Starting the label reader…");
    const c = new AbortController();
    abort.current = c;
    const timer = window.setTimeout(() => {
      c.abort();
      warn("error");
      progress("");
    }, 90000);
    try {
      const { identify } = await import("./reader");
      const answer = await identify(pictures, c.signal, (s) => {
        if (!c.signal.aborted) progress(s);
      });
      if (c.signal.aborted) return;
      if (!answer.ingredients && !answer.values.some(Boolean)) warn("blur");
      show(answer);
      window.scrollTo(0, 0);
    } catch {
      if (!c.signal.aborted) warn("error");
    } finally {
      clearTimeout(timer);
      if (!c.signal.aborted) progress("");
    }
  }
  const slot = Number(suffix.slice(1));
  const anchor = products[selected[0]];
  const sample = anchor
    ? products.find(
        (p) => p.group === anchor.group && !selected.includes(p.id) && p.grade,
      )
    : products[0];
  return (
    <section className="scanner narrow">
      <Back to={suffix ? "compare" : "home"}>
        {suffix ? "Comparison" : "Home"}
      </Back>
      {suffix && (
        <div className="over step">
          Scan product {slot + 1} of {total}
        </div>
      )}
      <h1>
        {review
          ? "Check your label"
          : live
            ? "Scan a food label"
            : pictures.length
              ? "Review photos"
              : upload
                ? "Upload a label"
                : "Scan a food label"}
      </h1>
      <p>
        Include the ingredients and nutrition panel in one or two photos.{" "}
        <a href={"#samples" + suffix}>Get sample labels</a>
      </p>
      <article className="panel scanpane">
        {error && (
          <div className="error" role="alert">
            <AlertCircle />
            <div>
              <b>{errors[error][0]}</b>
              <p>{errors[error][1]}</p>
            </div>
          </div>
        )}
        <input
          hidden
          type="file"
          multiple
          ref={input}
          data-testid="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            void readFiles(Array.from(e.target.files || []));
            e.target.value = "";
          }}
        />
        {!live && pictures.length > 0 && (
          <div className="photoStack">
            {pictures.map((src, i) => (
              <div
                className="photo"
                key={i}
                hidden={crop !== undefined && crop !== i}
              >
                <div className="photoBox">
                  <img alt={"Photo " + (i + 1)} src={src} />
                  {crop === i && (
                    <div
                      className="cropRect"
                      style={{
                        inset:
                          inset[2] +
                          "% " +
                          inset[1] +
                          "% " +
                          inset[3] +
                          "% " +
                          inset[0] +
                          "%",
                      }}
                    />
                  )}
                </div>
                {!busy && !review && crop === undefined && (
                  <div className="photoBtns">
                    <button onClick={() => void change(i, true)}>
                      <RotateCw /> Rotate
                    </button>
                    <button
                      onClick={() => {
                        cropAt(i);
                        adjust([0, 0, 0, 0]);
                      }}
                    >
                      <Crop /> Crop
                    </button>
                    <button onClick={() => select(i)}>
                      <Upload /> Replace
                    </button>
                    <button onClick={() => openCamera(i)}>
                      <Camera /> Retake
                    </button>
                    <button
                      aria-label={"Remove photo " + (i + 1)}
                      onClick={() => {
                        setPics((p) => p.filter((_, j) => j !== i));
                        warn(null);
                      }}
                    >
                      <Trash2 /> Remove
                    </button>
                  </div>
                )}
                {crop === i && (
                  <>
                    <div className="cropControls">
                      {["Left", "Right", "Top", "Bottom"].map((name, j) => (
                        <label key={name}>
                          {name}
                          <input
                            type="range"
                            max={48}
                            value={inset[j]}
                            onChange={(e) =>
                              adjust((a) =>
                                a.map((v, n) =>
                                  n === j ? Number(e.target.value) : v,
                                ),
                              )
                            }
                          />
                        </label>
                      ))}
                    </div>
                    <div className="actions">
                      <button
                        className="button small"
                        onClick={() => void change(i, false)}
                      >
                        Apply crop
                      </button>
                      <button
                        className="link"
                        onClick={() => cropAt(undefined)}
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
        {busy ? (
          <>
            <p className="working" role="status">
              <LoaderCircle />
              {busy}
            </p>
            {busy !== "Opening photos…" && (
              <button
                className="link"
                onClick={() => {
                  abort.current?.abort();
                  progress("");
                }}
              >
                Cancel
              </button>
            )}
          </>
        ) : review ? (
          <Review
            next={next}
            label={review}
            edit={show}
            selected={selected}
            choose={choose}
            suffix={suffix}
            retry={() => {
              show(undefined);
              warn(null);
            }}
          />
        ) : live ? (
          <>
            <div className="camera">
              <video muted playsInline autoPlay ref={video} />
              <div className="focus">
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
            <button className="button" disabled={!ready} onClick={snap}>
              <Camera />
              {ready ? "Take photo" : "Opening camera…"}
            </button>
            <button
              className="button outline"
              onClick={() => {
                setLive(false);
                setReady(false);
                select(replace.current);
              }}
            >
              <Upload />
              Upload a photo
            </button>
            <button
              className="link"
              onClick={() => {
                setLive(false);
                setReady(false);
              }}
            >
              Close camera
            </button>
          </>
        ) : (
          crop === undefined && (
            <>
              {!pictures.length ? (
                <button className="drop" onClick={() => select()}>
                  <ImagePlus size={36} />
                  <strong>
                    {error ? "Upload another photo" : "Choose photos"}
                  </strong>
                  <small>JPG, PNG or WebP · 15 MB each</small>
                </button>
              ) : (
                <button className="button" onClick={check}>
                  <ScanLine /> Read label
                </button>
              )}
              {pictures.length < 2 && (
                <button className="button outline" onClick={() => openCamera()}>
                  <Camera />
                  {pictures.length
                    ? "Take second photo"
                    : error
                      ? "Retry scan"
                      : "Open camera"}
                </button>
              )}
              {pictures.length === 1 && (
                <button className="button plain" onClick={() => select()}>
                  <Upload /> Upload second photo
                </button>
              )}
              {!pictures.length && sample && (
                <button className="link" onClick={() => add([sheet(sample)])}>
                  Try a sample label
                </button>
              )}
            </>
          )
        )}
        {!!pictures.length && !busy && !live && crop === undefined && (
          <button className="link" onClick={reset}>
            <RefreshCw size={16} />
            Retry scan
          </button>
        )}
        <a className="line" href={"#products" + suffix}>
          <Search size={17} />
          Search products
        </a>
        <small className="privacy">
          <ShieldCheck size={17} /> English text recognition runs on your
          device.
        </small>
      </article>
    </section>
  );
}
