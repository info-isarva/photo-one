import {
  FilesetResolver,
  ImageSegmenter,
  type ImageSegmenterResult,
} from "@mediapipe/tasks-vision";
import type { OrderDocument, QualityCheck } from "@/lib/order-session";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm";
const SELFIE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite";

let segmenterPromise: Promise<ImageSegmenter> | null = null;

async function getSegmenter(): Promise<ImageSegmenter> {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(WASM);
      try {
        return await ImageSegmenter.createFromOptions(vision, {
          baseOptions: { modelAssetPath: SELFIE_MODEL, delegate: "GPU" },
          runningMode: "IMAGE",
          outputCategoryMask: true,
          outputConfidenceMasks: true,
        });
      } catch {
        return ImageSegmenter.createFromOptions(vision, {
          baseOptions: { modelAssetPath: SELFIE_MODEL, delegate: "CPU" },
          runningMode: "IMAGE",
          outputCategoryMask: true,
          outputConfidenceMasks: true,
        });
      }
    })();
  }
  return segmenterPromise;
}

export type RuleEditResult = {
  dataUrl: string;
  width: number;
  height: number;
  checks: QualityCheck[];
  backgroundApplied: boolean;
};

function targetPixels(doc: OrderDocument): { width: number; height: number } {
  const dpi = 300;
  const mmToPx = (mm: number) => Math.round((mm / 25.4) * dpi);
  return {
    width: Math.min(1200, Math.max(600, mmToPx(doc.widthMm))),
    height: Math.min(1500, Math.max(600, mmToPx(doc.heightMm))),
  };
}

function backgroundRgb(doc: OrderDocument): [number, number, number] {
  const bg = doc.background.toLowerCase();
  if (bg.includes("grey") || bg.includes("gray")) return [240, 240, 240];
  if (bg.includes("off-white")) return [250, 250, 248];
  return [255, 255, 255];
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load photo"));
    img.src = dataUrl;
  });
}

/** Center-crop to document aspect ratio, then resize to rule pixel size. */
export async function cropToDocumentRules(
  dataUrl: string,
  doc: OrderDocument,
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
  const img = await loadImage(dataUrl);
  const { width: tw, height: th } = targetPixels(doc);
  const targetRatio = tw / th;
  const srcRatio = img.width / img.height;

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (srcRatio > targetRatio) {
    sw = Math.round(img.height * targetRatio);
    sx = Math.floor((img.width - sw) / 2);
  } else {
    sh = Math.round(img.width / targetRatio);
    sy = Math.floor((img.height - sh) / 2);
  }

  const canvas = document.createElement("canvas");
  canvas.width = tw;
  canvas.height = th;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
  return { canvas, width: tw, height: th };
}

function sampleMaskMean(
  data: Uint8Array | Float32Array,
  mw: number,
  mh: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): number {
  let sum = 0;
  let n = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      sum += data[y * mw + x];
      n += 1;
    }
  }
  return sum / Math.max(n, 1);
}

/**
 * Replace background with rule colour while keeping the person.
 * Auto-detects mask polarity (some selfie models mark person as 0).
 */
function applyMaskBackground(
  canvas: HTMLCanvasElement,
  mask: ImageSegmenterResult,
  rgb: [number, number, number],
): boolean {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return false;

  const { width, height } = canvas;
  const image = ctx.getImageData(0, 0, width, height);

  // Prefer confidence mask (higher = person for selfie_segmenter)
  const confidence = mask.confidenceMasks?.[0];
  if (confidence) {
    const confData = confidence.getAsFloat32Array();
    const mw = confidence.width;
    const mh = confidence.height;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const mx = Math.min(mw - 1, Math.floor((x / width) * mw));
        const my = Math.min(mh - 1, Math.floor((y / height) * mh));
        const personScore = confData[my * mw + mx];
        if (personScore < 0.45) {
          const i = (y * width + x) * 4;
          image.data[i] = rgb[0];
          image.data[i + 1] = rgb[1];
          image.data[i + 2] = rgb[2];
          image.data[i + 3] = 255;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
    return true;
  }

  const categoryMask = mask.categoryMask;
  if (!categoryMask) return false;
  const maskData = categoryMask.getAsUint8Array();
  const mw = categoryMask.width;
  const mh = categoryMask.height;

  // Detect polarity: face is usually near centre; corners are background
  const cx0 = Math.floor(mw * 0.35);
  const cx1 = Math.floor(mw * 0.65);
  const cy0 = Math.floor(mh * 0.25);
  const cy1 = Math.floor(mh * 0.65);
  const centerMean = sampleMaskMean(maskData, mw, mh, cx0, cy0, cx1, cy1);
  const cornerMean =
    (sampleMaskMean(maskData, mw, mh, 0, 0, Math.floor(mw * 0.12), Math.floor(mh * 0.12)) +
      sampleMaskMean(
        maskData,
        mw,
        mh,
        Math.floor(mw * 0.88),
        0,
        mw,
        Math.floor(mh * 0.12),
      )) /
    2;
  // If centre values are lower than corners, low value = person
  const lowIsPerson = centerMean < cornerMean;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const mx = Math.min(mw - 1, Math.floor((x / width) * mw));
      const my = Math.min(mh - 1, Math.floor((y / height) * mh));
      const m = maskData[my * mw + mx];
      const isPerson = lowIsPerson ? m < 128 : m > 0;
      if (!isPerson) {
        const i = (y * width + x) * 4;
        image.data[i] = rgb[0];
        image.data[i + 1] = rgb[1];
        image.data[i + 2] = rgb[2];
        image.data[i + 3] = 255;
      }
    }
  }
  ctx.putImageData(image, 0, 0);
  return true;
}

function ruleChecks(
  canvas: HTMLCanvasElement,
  doc: OrderDocument,
  backgroundApplied: boolean,
): QualityCheck[] {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  const { width, height } = canvas;
  const { data } = ctx.getImageData(0, 0, width, height);
  const step = 10;
  let edgeBright = 0;
  let edgeN = 0;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      const onEdge = x < width * 0.08 || x > width * 0.92 || y < height * 0.06 || y > height * 0.94;
      if (onEdge) {
        edgeN += 1;
        if (lum > 200) edgeBright += 1;
      }
    }
  }
  const plainBg = edgeN > 0 ? edgeBright / edgeN > 0.55 : backgroundApplied;
  const sizeOk = width >= 600 && height >= 600;
  const ratioOk = Math.abs(width / height - doc.widthMm / doc.heightMm) < 0.04;

  return [
    {
      id: "size",
      label: `Cropped to ${doc.size}`,
      pass: sizeOk && ratioOk,
      detail: `${width}×${height}px`,
    },
    {
      id: "background",
      label: `Background → ${doc.background}`,
      pass: plainBg || backgroundApplied,
      detail: backgroundApplied
        ? "Rule colour applied behind subject"
        : plainBg
          ? "Edges look plain"
          : "Retake on a plainer wall if needed",
    },
  ];
}

/** Crop + selfie segmentation background replace per country rules. */
export async function applyDocumentPhotoRules(
  dataUrl: string,
  doc: OrderDocument,
): Promise<RuleEditResult> {
  const { canvas, width, height } = await cropToDocumentRules(dataUrl, doc);
  const rgb = backgroundRgb(doc);
  let backgroundApplied = false;

  try {
    const segmenter = await getSegmenter();
    const result = segmenter.segment(canvas);
    backgroundApplied = applyMaskBackground(canvas, result, rgb);
  } catch {
    backgroundApplied = false;
  }

  const checks = ruleChecks(canvas, doc, backgroundApplied);
  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.92),
    width,
    height,
    checks,
    backgroundApplied,
  };
}
