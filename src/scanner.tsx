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
  Barcode,
  LoaderCircle,
} from "lucide-react";
import type { Product } from "./catalog";
import { Back, Pack } from "./main";
const errors = {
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
    "Keep the pack steady, avoid glare and include the name or the full barcode.",
  ],
  unknown: [
    "Product not found",
    "No clear match in the sample catalogue. Try a printed sample or search by name.",
  ],
  duplicate: ["Already selected", "Scan a different product for comparison."],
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
  const ratio = Math.min(1, 1800 / Math.max(w, h));
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.95);
}
export function Scanner({
  upload,
  choose,
  suffix,
  held,
}: {
  upload: boolean;
  choose: (p: Product) => void;
  suffix: string;
  held?: Product;
}) {
  const [live, setLive] = useState(!upload),
    [ready, setReady] = useState(false),
    [attempt, retry] = useState(0);
  const [code, mode] = useState(false),
    [pictures, setPics] = useState<string[]>([]);
  const [error, warn] = useState<Problem | null>(null),
    [busy, progress] = useState(""),
    [found, match] = useState<Product>();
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
  function openCamera() {
    warn(null);
    match(undefined);
    setReady(false);
    setLive(true);
    retry((x) => x + 1);
  }
  function reset() {
    abort.current?.abort();
    setPics([]);
    warn(null);
    match(undefined);
    progress("");
    setLive(false);
    setReady(false);
  }
  function add(url: string) {
    setLive(false);
    setReady(false);
    warn(null);
    match(undefined);
    setPics((t) => [...t, url].slice(0, 2));
  }
  async function file(f?: File) {
    if (!f) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
      f.size > 15 * 1024 * 1024
    ) {
      warn("format");
      return;
    }
    const url = URL.createObjectURL(f);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      add(picture(img, img.naturalWidth, img.naturalHeight));
    } catch {
      warn("format");
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function snap() {
    const v = video.current!;
    try {
      add(picture(v, v.videoWidth, v.videoHeight));
    } catch {
      warn("camera");
    }
  }
  async function check() {
    warn(null);
    progress("Checking barcode…");
    const c = new AbortController();
    abort.current = c;
    const timer = window.setTimeout(() => {
      c.abort();
      warn("error");
      progress("");
    }, 45000);
    try {
      const { identify } = await import("./reader");
      const answer = await identify(pictures, code, c.signal, (s) => {
        if (!c.signal.aborted) progress(s);
      });
      if (c.signal.aborted) return;
      if (!answer.product)
        warn(answer.reason === "unknown" ? "unknown" : "blur");
      else if (answer.product === held) warn("duplicate");
      else match(answer.product);
    } catch {
      if (!c.signal.aborted) warn("error");
    } finally {
      clearTimeout(timer);
      if (!c.signal.aborted) progress("");
    }
  }
  const max = code ? 1 : 2;
  return (
    <section className="narrow scanner">
      <Back to={suffix ? "compare" : "home"}>
        {suffix ? "Comparison" : "Home"}
      </Back>
      <h1>
        {found
          ? "Check your match"
          : live
            ? "Scan a product"
            : pictures.length
              ? "Review photos"
              : upload
                ? "Upload a photo"
                : "Scan a product"}
      </h1>
      <p>
        Matches are limited to our <a href="#samples">sample labels</a>.{" "}
        {held ? "Choose a different pack from " + held.name + "." : ""}
      </p>
      <article className="panel scanpane">
        {found ? (
          <>
            <div className="mini">
              <Pack p={found} />
              <div>
                <h2>{found.name}</h2>
                <p>
                  {found.brand} · {found.size}
                </p>
              </div>
            </div>
            <p>Does this sample match your photo?</p>
            <button className="button" onClick={() => choose(found)}>
              <Check />
              Yes, view {suffix ? "comparison" : "result"}
            </button>
            <button className="button outline" onClick={reset}>
              Try another photo
            </button>
          </>
        ) : (
          <>
            {!pictures.length && (
              <div className="tabs">
                {["Food label", "Barcode"].map((x, i) => (
                  <button
                    key={x}
                    aria-pressed={code === !!i}
                    onClick={() => {
                      mode(!!i);
                      if (error === "unknown" || error === "blur") warn(null);
                    }}
                  >
                    {i ? <Barcode /> : <ScanLine />}
                    {x}
                  </button>
                ))}
              </div>
            )}
            <p className="instructions">
              {code
                ? "Keep the entire barcode inside the picture."
                : pictures.length === 1
                  ? "Use one photo if both panels are visible. Otherwise add the missing panel."
                  : "Include the product name. Capture the ingredients and nutrition panel together or in two photos."}
            </p>
            {pictures.length > 0 && (
              <div className="previews">
                {pictures.map((src, i) => (
                  <div key={i}>
                    <img src={src} alt={"Photo " + (i + 1)} />
                    {!busy && (
                      <button
                        aria-label={"Remove photo " + (i + 1)}
                        onClick={() => {
                          setPics((p) => p.filter((_, n) => n !== i));
                          warn(null);
                        }}
                      >
                        <Trash2 size={19} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {error && (
              <div className="error" role="alert">
                <AlertCircle />
                <div>
                  <b>{errors[error][0]}</b>
                  <p>{errors[error][1]}</p>
                </div>
              </div>
            )}
            {busy ? (
              <>
                <p role="status" className="working">
                  <LoaderCircle />
                  {busy}
                </p>
                <button
                  className="link"
                  onClick={() => {
                    abort.current?.abort();
                    progress("");
                  }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <input
                  hidden
                  ref={input}
                  data-testid="file"
                  type="file"
                  accept="image/jpeg,image/webp,image/png"
                  onChange={(e) => {
                    void file(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                {live ? (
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
                  <>
                    {pictures.length > 0 && (
                      <button className="button" onClick={check}>
                        <ScanLine />
                        {error ? "Try again" : "Check product"}
                      </button>
                    )}
                    {pictures.length === 0 && !error && (
                      <button
                        className="drop"
                        onClick={() => input.current?.click()}
                      >
                        <ImagePlus size={36} />
                        <strong>Choose a photo</strong>
                        <small>JPG, PNG or WebP · Up to 15 MB</small>
                      </button>
                    )}
                    {pictures.length < max && (
                      <button className="button outline" onClick={openCamera}>
                        <Camera />
                        {pictures.length
                          ? "Take second photo"
                          : error
                            ? "Try scanning again"
                            : "Open camera"}
                      </button>
                    )}
                    {pictures.length > 0 && (
                      <button
                        className="link"
                        onClick={() => {
                          reset();
                          if (!upload) openCamera();
                        }}
                      >
                        <RefreshCw size={16} />
                        Start again
                      </button>
                    )}
                  </>
                )}
                {pictures.length < max &&
                  (live || !!pictures.length || error) && (
                    <button
                      className="button plain"
                      onClick={() => input.current?.click()}
                    >
                      <Upload />
                      {pictures.length
                        ? "Upload second photo"
                        : "Upload a photo"}
                    </button>
                  )}
              </>
            )}
          </>
        )}
        <a className="line" href={"#products" + suffix}>
          <Search size={17} />
          Search by name
        </a>
        <small className="privacy">
          <ShieldCheck size={17} /> Photos stay on your device.
        </small>
      </article>
    </section>
  );
}
