import type { OrderDocument } from "@/lib/order-session";

export type DocumentRule = {
  title: string;
  detail: string;
};

export type DocumentOption = OrderDocument & {
  flag: string;
  blurb: string;
  priceAed: number;
  active: boolean;
  rules: DocumentRule[];
};

const DEFAULT_RULES: DocumentRule[] = [
  {
    title: "Face the camera",
    detail: "Direct gaze, neutral expression, mouth closed",
  },
  {
    title: "Even lighting",
    detail: "No hard shadows across the face or background",
  },
  {
    title: "Eyewear",
    detail: "Remove glasses unless a medical exception applies",
  },
  {
    title: "Framing",
    detail: "Head height and crop follow embassy ranges",
  },
];

/** Seed / fallback masters — live source of truth is the shared app store. */
export const DEFAULT_DOCUMENTS: DocumentOption[] = [
  {
    id: "us-ds160",
    name: "United States",
    doc: "Passport / Visa (DS-160)",
    size: "51 × 51 mm",
    widthMm: 51,
    heightMm: 51,
    background: "Plain off-white / white",
    flag: "us",
    blurb: "Square biometric for DS-160 & passport renewals",
    priceAed: 26.25,
    active: true,
    rules: [
      ...DEFAULT_RULES,
      {
        title: "Square crop",
        detail: "Full face centred in 51×51 mm / 600×600 px digital file",
      },
    ],
  },
  {
    id: "uae-visa",
    name: "United Arab Emirates",
    doc: "Visa / Emirates ID",
    size: "35 × 45 mm",
    widthMm: 35,
    heightMm: 45,
    background: "Plain white",
    flag: "ae",
    blurb: "ICA / Emirates ID compliant framing",
    priceAed: 26.25,
    active: true,
    rules: [
      ...DEFAULT_RULES,
      {
        title: "White background",
        detail: "Plain white only — no patterns or shadows behind the subject",
      },
    ],
  },
  {
    id: "schengen",
    name: "Schengen / EU",
    doc: "Short-stay visa",
    size: "35 × 45 mm",
    widthMm: 35,
    heightMm: 45,
    background: "Light grey / white",
    flag: "eu",
    blurb: "Schengen short-stay photo rules",
    priceAed: 26.25,
    active: true,
    rules: [
      ...DEFAULT_RULES,
      {
        title: "Head size",
        detail: "Chin to crown within Schengen head-height range for 35×45 mm",
      },
    ],
  },
  {
    id: "india-evisa",
    name: "India",
    doc: "e-Visa / Passport",
    size: "51 × 51 mm",
    widthMm: 51,
    heightMm: 51,
    background: "White",
    flag: "in",
    blurb: "Square e-Visa / passport digital file",
    priceAed: 26.25,
    active: true,
    rules: [
      ...DEFAULT_RULES,
      {
        title: "Square digital file",
        detail: "White background, square framing for India e-Visa upload",
      },
    ],
  },
];

/** @deprecated Prefer getDocuments() / useDocuments() — kept for static fallbacks */
export const DOCUMENTS = DEFAULT_DOCUMENTS;

export function toOrderDocument(doc: DocumentOption): OrderDocument {
  return {
    id: doc.id,
    name: doc.name,
    doc: doc.doc,
    size: doc.size,
    widthMm: doc.widthMm,
    heightMm: doc.heightMm,
    background: doc.background,
  };
}

export function formatSizeLabel(widthMm: number, heightMm: number) {
  return `${widthMm} × ${heightMm} mm`;
}
