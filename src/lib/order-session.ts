export type OrderApplicant = {
  fullName: string;
  email: string;
  phone: string;
  city: string;
};

export type OrderDocument = {
  id: string;
  name: string;
  doc: string;
  size: string;
  widthMm: number;
  heightMm: number;
  background: string;
};

export type QualityCheck = {
  id: string;
  label: string;
  pass: boolean;
  detail?: string;
};

export type OrderPhoto = {
  dataUrl: string;
  /** Raw capture before rule crop / background fix */
  originalDataUrl?: string;
  source: "camera" | "upload";
  capturedAt: string;
  width: number;
  height: number;
  checks: QualityCheck[];
  rulesApplied?: boolean;
};

export type OrderSession = {
  applicant?: OrderApplicant;
  document?: OrderDocument;
  photo?: OrderPhoto;
};

const KEY = "photo-one-order";

export function readOrderSession(): OrderSession {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return {};
    return JSON.parse(raw) as OrderSession;
  } catch {
    return {};
  }
}

export function writeOrderSession(patch: Partial<OrderSession>): OrderSession {
  const next = { ...readOrderSession(), ...patch };
  sessionStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function clearOrderPhoto(): OrderSession {
  const current = readOrderSession();
  delete current.photo;
  sessionStorage.setItem(KEY, JSON.stringify(current));
  return current;
}
