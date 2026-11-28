const packageRoot = "https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/";
const supported = new Set(["image/png", "image/jpeg", "image/webp", "image/bmp", "image/gif"]);
let engineLoading;
export function imageFromTransfer(transfer) {
  const item = Array.from(transfer?.items ?? []).find(
    (i) => i.kind === "file" && supported.has(i.type)
  );
  return item?.getAsFile() || Array.from(transfer?.files ?? []).find((f) => supported.has(f.type));
}
export async function decodeImage(file) {
  if (!supported.has(file?.type))
    throw new Error("Choose a PNG, JPEG, WebP, GIF, or bitmap image.");
  if (file.size > 32 * 1024 * 1024)
    throw new Error(
      "This image is too large. Crop the screenshot or use a file under 32 megabytes."
    );
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) throw new Error("The image could not be decoded.");
    const canvas = document.createElement("canvas");
    const scale = Math.min(
      2,
      Math.max(1, 1350 / img.naturalWidth),
      4800 / Math.max(img.naturalWidth, img.naturalHeight),
      Math.sqrt(14000000 / (img.naturalWidth * img.naturalHeight))
    );
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}
const hex = (rgb) => "#" + rgb.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
export function palette(canvas) {
  const small = document.createElement("canvas"),
    scale = Math.min(1, 180 / Math.max(canvas.width, canvas.height));
  small.width = Math.max(1, Math.round(canvas.width * scale));
  small.height = Math.max(1, Math.round(canvas.height * scale));
  const ctx = small.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(canvas, 0, 0, small.width, small.height);
  const pixels = ctx.getImageData(0, 0, small.width, small.height).data,
    bins = new Map();
  for (let i = 0; i < pixels.length; i += 4) {
    const rgb = [pixels[i], pixels[i + 1], pixels[i + 2]],
      low = Math.min(...rgb),
      high = Math.max(...rgb);
    if (low > 240 || high < 16 || pixels[i + 3] < 128) continue;
    const key = rgb.map((n) => n >> 5).join(","),
      bin = bins.get(key) || { count: 0, sum: [0, 0, 0], chroma: high - low };
    bin.count++;
    rgb.forEach((n, j) => (bin.sum[j] += n));
    bins.set(key, bin);
  }
  const binsByCount = [...bins.values()].sort((a, b) => b.count - a.count);
  const colored = binsByCount.filter(
    (b) => b.chroma > 35 && b.count >= Math.max(2, small.width * small.height * 0.0008)
  );
  const choices = [];
  for (const b of [...colored, ...binsByCount]) {
    const rgb = b.sum.map((n) => n / b.count);
    if (choices.every((prev) => Math.hypot(...rgb.map((n, i) => n - prev[i])) > 57))
      choices.push(rgb);
    if (choices.length === 5) break;
  }
  return choices.map(hex);
}
function loadEngine() {
  if (globalThis.Tesseract?.createWorker) return Promise.resolve(globalThis.Tesseract);
  if (!engineLoading) {
    engineLoading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const fail = () => {
        clearTimeout(timer);
        script.remove();
        engineLoading = null;
        reject(
          new Error(
            "The text reader could not load. Check your connection and try again, or paste the text."
          )
        );
      };
      const timer = setTimeout(fail, 25000);
      script.src = packageRoot + "tesseract.min.js";
      script.crossOrigin = "anonymous";
      script.referrerPolicy = "no-referrer";
      script.onload = () => {
        if (!globalThis.Tesseract?.createWorker) {
          fail();
          return;
        }
        clearTimeout(timer);
        resolve(globalThis.Tesseract);
      };
      script.onerror = fail;
      document.head.append(script);
    });
  }
  return engineLoading;
}
export async function readScreenshot(canvas, onProgress, signal) {
  signal.throwIfAborted();
  if (globalThis.TextDetector) {
    try {
      const boxes = await new globalThis.TextDetector().detect(canvas);
      const text = boxes
        .slice()
        .sort((a, b) => a.boundingBox.y - b.boundingBox.y || a.boundingBox.x - b.boundingBox.x)
        .map((box) => box.rawValue)
        .join("\n")
        .trim();
      if (text) {
        signal.throwIfAborted();
        return text;
      }
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  onProgress("Loading the English text reader. The image stays on this device.");
  const engine = await loadEngine();
  signal.throwIfAborted();
  let worker,
    timer,
    rejectRun,
    closed = false;
  const stop = () => {
    closed = true;
    if (worker) {
      worker.terminate().catch(() => {});
      worker = null;
    }
  };
  const abort = () => {
    stop();
    rejectRun(new DOMException("Canceled", "AbortError"));
  };
  const deadline = new Promise((_, reject) => {
    rejectRun = reject;
    timer = setTimeout(() => {
      stop();
      reject(new Error("Reading timed out. Crop the image around the text and try again."));
    }, 120000);
  });
  signal.addEventListener("abort", abort, { once: true });
  const recognize = async () => {
    const created = await engine.createWorker("eng", 1, {
      workerPath: packageRoot + "worker.min.js",
      corePath: "https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0",
      langPath: "https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int",
      logger: (m) => {
        if (!closed)
          onProgress(
            m.status === "recognizing text"
              ? "Reading text · " + Math.round(100 * (m.progress || 0)) + "%"
              : "Preparing the English text reader…"
          );
      },
      errorHandler: (e) =>
        rejectRun(
          new Error(
            "Text recognition failed. Check the connection, retry with a clearer crop, or paste the text."
          )
        )
    });
    if (closed) {
      await created.terminate();
      return "";
    }
    worker = created;
    const result = await worker.recognize(canvas);
    return result.data.text.trim();
  };
  try {
    return await Promise.race([recognize(), deadline]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
    stop();
  }
}
