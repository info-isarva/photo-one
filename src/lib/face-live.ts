import {
  FaceLandmarker,
  FilesetResolver,
  type FaceLandmarkerResult,
} from "@mediapipe/tasks-vision";
import type { QualityCheck } from "@/lib/order-session";

export type LiveGuidance = {
  ready: boolean;
  message: string;
  checks: QualityCheck[];
  faceBox?: { x: number; y: number; w: number; h: number };
};

const MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm";

let landmarkerPromise: Promise<FaceLandmarker> | null = null;
let consolePatched = false;

/** MediaPipe/TFLite logs INFO via console.error — Next.js shows a red overlay. */
function quietMediaPipeConsole() {
  if (consolePatched || typeof window === "undefined") return;
  consolePatched = true;
  const originalError = console.error.bind(console);
  const originalWarn = console.warn.bind(console);
  const noise = (args: unknown[]) => {
    const text = args.map(String).join(" ");
    return (
      text.includes("TensorFlow Lite") ||
      text.includes("XNNPACK") ||
      text.includes("Created TensorFlow") ||
      text.includes("Inference Feedback") ||
      text.includes("feedback manager")
    );
  };
  console.error = (...args: unknown[]) => {
    if (noise(args)) return;
    originalError(...args);
  };
  console.warn = (...args: unknown[]) => {
    if (noise(args)) return;
    originalWarn(...args);
  };
}

export function getFaceLandmarker(): Promise<FaceLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      quietMediaPipeConsole();
      const vision = await FilesetResolver.forVisionTasks(WASM);
      try {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL, delegate: "GPU" },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
        });
      } catch {
        return FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL, delegate: "CPU" },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
        });
      }
    })();
  }
  return landmarkerPromise;
}

/** Guide oval in normalized video coords (mirrored display). */
const OVAL = { cx: 0.5, cy: 0.42, rx: 0.17, ry: 0.29 };
const EYE_Y = 0.393; // matches guide "Eye Axis" ~118/300

function avg(points: { x: number; y: number }[]) {
  const n = points.length || 1;
  return {
    x: points.reduce((s, p) => s + p.x, 0) / n,
    y: points.reduce((s, p) => s + p.y, 0) / n,
  };
}

function blendScore(
  blends: FaceLandmarkerResult["faceBlendshapes"],
  name: string,
): number {
  const cats = blends?.[0]?.categories;
  if (!cats) return 0;
  return cats.find((c) => c.categoryName === name)?.score ?? 0;
}

export function evaluateLiveFrame(
  result: FaceLandmarkerResult,
  mirrored = true,
): LiveGuidance {
  const lm = result.faceLandmarks?.[0];
  if (!lm?.length) {
    return {
      ready: false,
      message: "No face detected — centre your face in the oval",
      checks: [
        { id: "face", label: "Face detected", pass: false, detail: "Looking for a face…" },
        { id: "center", label: "Face centred in oval", pass: false, detail: "Pending" },
        { id: "distance", label: "Correct distance", pass: false, detail: "Pending" },
        { id: "eyes", label: "Eye level aligned", pass: false, detail: "Pending" },
        { id: "pose", label: "Looking straight", pass: false, detail: "Pending" },
        { id: "expression", label: "Neutral expression", pass: false, detail: "Pending" },
      ],
    };
  }

  // Landmark indices (MediaPipe Face Mesh)
  const nose = lm[1];
  const leftEye = avg([lm[33], lm[133]]);
  const rightEye = avg([lm[362], lm[263]]);
  const mouthTop = lm[13];
  const mouthBot = lm[14];

  const xs = lm.map((p) => (mirrored ? 1 - p.x : p.x));
  const ys = lm.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const faceW = maxX - minX;
  const faceH = maxY - minY;
  const faceCx = (minX + maxX) / 2;
  const faceCy = (minY + maxY) / 2;

  const mapX = (x: number) => (mirrored ? 1 - x : x);
  const eyeMidY = (leftEye.y + rightEye.y) / 2;
  const eyeMidX = (mapX(leftEye.x) + mapX(rightEye.x)) / 2;
  const noseX = mapX(nose.x);

  const dx = (faceCx - OVAL.cx) / OVAL.rx;
  const dy = (faceCy - OVAL.cy) / OVAL.ry;
  const inOval = dx * dx + dy * dy < 0.85;
  const centered = Math.abs(dx) < 0.35 && Math.abs(dy) < 0.35;

  // Target face height ~55–70% of oval height
  const heightRatio = faceH / (OVAL.ry * 2);
  const distanceOk = heightRatio >= 0.72 && heightRatio <= 1.15;
  const tooClose = heightRatio > 1.15;
  const tooFar = heightRatio < 0.72;

  const eyeAxisOk = Math.abs(eyeMidY - EYE_Y) < 0.06;
  const lookingStraight =
    Math.abs(noseX - eyeMidX) < 0.045 && Math.abs(noseX - OVAL.cx) < 0.08;

  const smile = blendScore(result.faceBlendshapes, "mouthSmileLeft") +
    blendScore(result.faceBlendshapes, "mouthSmileRight");
  const jawOpen = blendScore(result.faceBlendshapes, "jawOpen");
  const mouthGap = Math.abs(mouthBot.y - mouthTop.y);
  const neutral = smile < 0.35 && jawOpen < 0.25 && mouthGap < 0.04;

  const faceOk = true;
  const checks: QualityCheck[] = [
    {
      id: "face",
      label: "Face detected",
      pass: faceOk,
      detail: "Tracking landmarks live",
    },
    {
      id: "center",
      label: "Face centred in oval",
      pass: centered && inOval,
      detail: centered && inOval ? "Aligned" : "Move into the oval centre",
    },
    {
      id: "distance",
      label: "Correct distance",
      pass: distanceOk,
      detail: tooClose ? "Move back a little" : tooFar ? "Move closer" : "Distance OK",
    },
    {
      id: "eyes",
      label: "Eye level aligned",
      pass: eyeAxisOk,
      detail: eyeAxisOk ? "On eye axis" : "Raise or lower your chin slightly",
    },
    {
      id: "pose",
      label: "Looking straight",
      pass: lookingStraight,
      detail: lookingStraight ? "Frontal pose" : "Face the camera directly",
    },
    {
      id: "expression",
      label: "Neutral expression",
      pass: neutral,
      detail: neutral ? "Mouth closed, neutral" : "Relax face, close mouth",
    },
  ];

  const ready = checks.every((c) => c.pass);
  let message = "Hold steady — looking good";
  if (!ready) {
    const fail = checks.find((c) => !c.pass);
    message = fail?.detail ?? "Adjust position";
  }

  return {
    ready,
    message,
    checks,
    faceBox: { x: minX, y: minY, w: faceW, h: faceH },
  };
}

export const idleLiveGuidance: LiveGuidance = {
  ready: false,
  message: "Open the camera to start live scanning",
  checks: [
    { id: "face", label: "Face detected", pass: false, detail: "Camera off" },
    { id: "center", label: "Face centred in oval", pass: false, detail: "Camera off" },
    { id: "distance", label: "Correct distance", pass: false, detail: "Camera off" },
    { id: "eyes", label: "Eye level aligned", pass: false, detail: "Camera off" },
    { id: "pose", label: "Looking straight", pass: false, detail: "Camera off" },
    { id: "expression", label: "Neutral expression", pass: false, detail: "Camera off" },
  ],
};
