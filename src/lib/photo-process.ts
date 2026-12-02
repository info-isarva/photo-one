import type { QualityCheck } from "@/lib/order-session";

export type ProcessedPhoto = {
  dataUrl: string;
  width: number;
  height: number;
  checks: QualityCheck[];
};

/** Center-crop to square and export JPEG preview derivative. */
export async function processImageFile(file: File): Promise<ProcessedPhoto> {
  const bitmap = await createImageBitmap(file);
  return processBitmap(bitmap);
}

export async function processVideoFrame(
  video: HTMLVideoElement,
  mirrored = true,
): Promise<ProcessedPhoto> {
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w || !h) throw new Error("Camera frame not ready");

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  if (mirrored) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, w, h);

  const bitmap = await createImageBitmap(canvas);
  return processBitmap(bitmap);
}

function processBitmap(bitmap: ImageBitmap): ProcessedPhoto {
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = Math.floor((bitmap.width - side) / 2);
  const sy = Math.floor((bitmap.height - side) / 2);
  const out = Math.min(1200, side);

  const canvas = document.createElement("canvas");
  canvas.width = out;
  canvas.height = out;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas unavailable");

  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, out, out);
  bitmap.close();

  const { data } = ctx.getImageData(0, 0, out, out);
  const checks = runQualityChecks(data, out, out);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

  return { dataUrl, width: out, height: out, checks };
}

function runQualityChecks(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): QualityCheck[] {
  const sampleStep = 8;
  let sum = 0;
  let sumSq = 0;
  let dark = 0;
  let bright = 0;
  let n = 0;
  let edge = 0;
  let edgeN = 0;

  for (let y = 0; y < height; y += sampleStep) {
    for (let x = 0; x < width; x += sampleStep) {
      const i = (y * width + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sum += lum;
      sumSq += lum * lum;
      n += 1;
      if (lum < 40) dark += 1;
      if (lum > 245) bright += 1;

      if (x + sampleStep < width) {
        const j = (y * width + (x + sampleStep)) * 4;
        const lum2 =
          0.2126 * data[j] + 0.7152 * data[j + 1] + 0.0722 * data[j + 2];
        edge += Math.abs(lum - lum2);
        edgeN += 1;
      }
    }
  }

  const mean = sum / Math.max(n, 1);
  const variance = sumSq / Math.max(n, 1) - mean * mean;
  const darkRatio = dark / Math.max(n, 1);
  const brightRatio = bright / Math.max(n, 1);
  const sharpness = edge / Math.max(edgeN, 1);

  const resolutionOk = width >= 600 && height >= 600;
  const lightingOk = mean >= 55 && mean <= 210 && darkRatio < 0.28;
  const glareOk = brightRatio < 0.12;
  const sharpOk = sharpness >= 6;
  const contrastOk = variance >= 350;

  return [
    {
      id: "resolution",
      label: "Resolution suitable",
      pass: resolutionOk,
      detail: resolutionOk
        ? `${width}×${height}px`
        : "Use a clearer capture or higher-res upload",
    },
    {
      id: "lighting",
      label: "Even lighting",
      pass: lightingOk,
      detail: lightingOk ? "Exposure looks usable" : "Move to brighter, even light",
    },
    {
      id: "glare",
      label: "No strong glare",
      pass: glareOk,
      detail: glareOk ? "Highlights controlled" : "Reduce reflections / glasses glare",
    },
    {
      id: "sharpness",
      label: "Focus / sharpness",
      pass: sharpOk,
      detail: sharpOk ? "Detail looks clear" : "Hold steady and retake",
    },
    {
      id: "contrast",
      label: "Subject contrast",
      pass: contrastOk,
      detail: contrastOk
        ? "Face/background separation OK"
        : "Improve contrast vs background",
    },
  ];
}
