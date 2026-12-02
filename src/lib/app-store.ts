import {
  DEFAULT_DOCUMENTS,
  formatSizeLabel,
  type DocumentOption,
} from "@/lib/documents";
import type { OrderApplicant, OrderDocument, QualityCheck } from "@/lib/order-session";

export type AppStatus = "new" | "in_review" | "awaiting_user" | "processed" | "rejected";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed";

export type Application = {
  id: string;
  publicRef: string;
  createdAt: string;
  updatedAt: string;
  applicant: OrderApplicant;
  document: OrderDocument;
  status: AppStatus;
  paymentStatus: PaymentStatus;
  amount: number;
  currency: string;
  photoDataUrl?: string;
  originalPhotoDataUrl?: string;
  checks: QualityCheck[];
  rejectReason?: string;
  freeRetakeUsed: boolean;
  processingMode: "auto" | "expert" | "hybrid";
  adminNotes?: string;
};

export type AdminSession = {
  email: string;
  name: string;
  role: "super_admin" | "operator";
};

type Db = {
  applications: Application[];
  documents: DocumentOption[];
  adminSession: AdminSession | null;
};

const KEY = "photo-one-db-v1";

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

function cloneDefaults(): DocumentOption[] {
  return JSON.parse(JSON.stringify(DEFAULT_DOCUMENTS)) as DocumentOption[];
}

function emptyDb(): Db {
  return {
    applications: seedApps(),
    documents: cloneDefaults(),
    adminSession: null,
  };
}

function normalizeDocument(raw: Partial<DocumentOption> & { id: string }): DocumentOption {
  const fallback = DEFAULT_DOCUMENTS.find((d) => d.id === raw.id) ?? DEFAULT_DOCUMENTS[0];
  const widthMm = Number(raw.widthMm ?? fallback.widthMm);
  const heightMm = Number(raw.heightMm ?? fallback.heightMm);
  return {
    id: raw.id,
    name: raw.name ?? fallback.name,
    doc: raw.doc ?? fallback.doc,
    widthMm,
    heightMm,
    size: raw.size?.trim() ? raw.size : formatSizeLabel(widthMm, heightMm),
    background: raw.background ?? fallback.background,
    flag: raw.flag ?? fallback.flag,
    blurb: raw.blurb ?? fallback.blurb,
    priceAed: Number(raw.priceAed ?? fallback.priceAed ?? 26.25),
    active: raw.active ?? true,
    rules:
      Array.isArray(raw.rules) && raw.rules.length > 0
        ? raw.rules.map((r) => ({
            title: r.title || "Rule",
            detail: r.detail || "",
          }))
        : fallback.rules,
  };
}

function seedApps(): Application[] {
  const docs = cloneDefaults();
  const now = Date.now();
  return [
    {
      id: uid("app"),
      publicRef: "PO-1001",
      createdAt: new Date(now - 86400000 * 2).toISOString(),
      updatedAt: new Date(now - 86400000).toISOString(),
      applicant: {
        fullName: "Aisha Rahman",
        email: "aisha@example.com",
        phone: "+971501112233",
        city: "Dubai",
      },
      document: {
        id: docs[0].id,
        name: docs[0].name,
        doc: docs[0].doc,
        size: docs[0].size,
        widthMm: docs[0].widthMm,
        heightMm: docs[0].heightMm,
        background: docs[0].background,
      },
      status: "in_review",
      paymentStatus: "paid",
      amount: docs[0].priceAed,
      currency: "AED",
      checks: [],
      freeRetakeUsed: false,
      processingMode: "hybrid",
    },
    {
      id: uid("app"),
      publicRef: "PO-1002",
      createdAt: new Date(now - 3600000 * 5).toISOString(),
      updatedAt: new Date(now - 3600000 * 4).toISOString(),
      applicant: {
        fullName: "Vikram Shah",
        email: "vikram@example.com",
        phone: "+971509998877",
        city: "Abu Dhabi",
      },
      document: {
        id: docs[3].id,
        name: docs[3].name,
        doc: docs[3].doc,
        size: docs[3].size,
        widthMm: docs[3].widthMm,
        heightMm: docs[3].heightMm,
        background: docs[3].background,
      },
      status: "new",
      paymentStatus: "unpaid",
      amount: docs[3].priceAed,
      currency: "AED",
      checks: [],
      freeRetakeUsed: false,
      processingMode: "auto",
    },
  ];
}

function readDb(): Db {
  if (typeof window === "undefined") return emptyDb();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const db = emptyDb();
      localStorage.setItem(KEY, JSON.stringify(db));
      return db;
    }
    const parsed = JSON.parse(raw) as Partial<Db>;
    const documents =
      Array.isArray(parsed.documents) && parsed.documents.length > 0
        ? parsed.documents.map((d) => normalizeDocument(d))
        : cloneDefaults();
    const db: Db = {
      applications: Array.isArray(parsed.applications) ? parsed.applications : seedApps(),
      documents,
      adminSession: parsed.adminSession ?? null,
    };
    if (!Array.isArray(parsed.documents) || parsed.documents.length === 0) {
      writeDb(db);
    }
    return db;
  } catch {
    return emptyDb();
  }
}

function writeDb(db: Db) {
  localStorage.setItem(KEY, JSON.stringify(db));
  window.dispatchEvent(new Event("photo-one-db"));
}

export function subscribeStore(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb();
  window.addEventListener("photo-one-db", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("photo-one-db", handler);
    window.removeEventListener("storage", handler);
  };
}

export function getApplications(): Application[] {
  return readDb().applications.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getApplication(id: string): Application | undefined {
  return readDb().applications.find((a) => a.id === id || a.publicRef === id);
}

export function upsertApplication(
  input: Omit<Application, "id" | "publicRef" | "createdAt" | "updatedAt"> & {
    id?: string;
    publicRef?: string;
  },
): Application {
  const db = readDb();
  const existing = input.id ? db.applications.find((a) => a.id === input.id) : undefined;
  const now = new Date().toISOString();
  if (existing) {
    const next = { ...existing, ...input, updatedAt: now } as Application;
    db.applications = db.applications.map((a) => (a.id === existing.id ? next : a));
    writeDb(db);
    return next;
  }
  const app: Application = {
    ...input,
    id: input.id ?? uid("app"),
    publicRef: input.publicRef ?? `PO-${1000 + db.applications.length + 1}`,
    createdAt: now,
    updatedAt: now,
  };
  db.applications = [app, ...db.applications];
  writeDb(db);
  return app;
}

export function updateApplicationStatus(
  id: string,
  patch: Partial<
    Pick<Application, "status" | "paymentStatus" | "rejectReason" | "adminNotes" | "processingMode">
  >,
): Application | null {
  const db = readDb();
  const idx = db.applications.findIndex((a) => a.id === id);
  if (idx < 0) return null;
  db.applications[idx] = {
    ...db.applications[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  writeDb(db);
  return db.applications[idx];
}

export function getAdminSession(): AdminSession | null {
  return readDb().adminSession;
}

export function adminLogin(email: string, _password: string): AdminSession {
  const session: AdminSession = {
    email: email.trim() || "ops@photoone.ae",
    name: "Photo One Ops",
    role: "super_admin",
  };
  const db = readDb();
  db.adminSession = session;
  writeDb(db);
  return session;
}

export function adminLogout() {
  const db = readDb();
  db.adminSession = null;
  writeDb(db);
}

export function dashboardStats() {
  const apps = getApplications();
  return {
    total: apps.length,
    new: apps.filter((a) => a.status === "new").length,
    inReview: apps.filter((a) => a.status === "in_review").length,
    awaiting: apps.filter((a) => a.status === "awaiting_user").length,
    processed: apps.filter((a) => a.status === "processed").length,
    rejected: apps.filter((a) => a.status === "rejected").length,
    paid: apps.filter((a) => a.paymentStatus === "paid").length,
    unpaid: apps.filter((a) => a.paymentStatus === "unpaid").length,
    revenue: apps
      .filter((a) => a.paymentStatus === "paid")
      .reduce((s, a) => s + a.amount, 0),
  };
}

export function getDocuments(opts?: { activeOnly?: boolean }): DocumentOption[] {
  const docs = readDb().documents.map((d) => normalizeDocument(d));
  if (opts?.activeOnly) return docs.filter((d) => d.active);
  return docs;
}

export function getDocument(id: string): DocumentOption | undefined {
  return getDocuments().find((d) => d.id === id);
}

export function saveDocument(input: DocumentOption): DocumentOption {
  const db = readDb();
  const next = normalizeDocument({
    ...input,
    size: formatSizeLabel(Number(input.widthMm), Number(input.heightMm)),
  });
  const idx = db.documents.findIndex((d) => d.id === next.id);
  if (idx >= 0) {
    db.documents[idx] = next;
  } else {
    db.documents = [...db.documents, next];
  }
  writeDb(db);
  return next;
}

export function addDocument(partial?: Partial<DocumentOption>): DocumentOption {
  const id = partial?.id?.trim() || uid("doc");
  const widthMm = Number(partial?.widthMm ?? 35);
  const heightMm = Number(partial?.heightMm ?? 45);
  const doc = normalizeDocument({
    id,
    name: partial?.name ?? "New country",
    doc: partial?.doc ?? "Passport / Visa",
    widthMm,
    heightMm,
    size: formatSizeLabel(widthMm, heightMm),
    background: partial?.background ?? "Plain white",
    flag: partial?.flag ?? "ae",
    blurb: partial?.blurb ?? "Editable country master",
    priceAed: partial?.priceAed ?? 26.25,
    active: partial?.active ?? true,
    rules: partial?.rules ?? [
      {
        title: "Face the camera",
        detail: "Direct gaze, neutral expression, mouth closed",
      },
      {
        title: "Even lighting",
        detail: "No hard shadows across the face or background",
      },
      {
        title: "Framing",
        detail: "Head height and crop follow embassy ranges",
      },
    ],
  });
  const db = readDb();
  db.documents = [...db.documents, doc];
  writeDb(db);
  return doc;
}

export function deleteDocument(id: string): boolean {
  const db = readDb();
  if (db.documents.length <= 1) return false;
  const next = db.documents.filter((d) => d.id !== id);
  if (next.length === db.documents.length) return false;
  db.documents = next;
  writeDb(db);
  return true;
}

export function resetDocuments(): DocumentOption[] {
  const db = readDb();
  db.documents = cloneDefaults();
  writeDb(db);
  return db.documents;
}

export function createApplicationFromSession(input: {
  applicant: OrderApplicant;
  document: OrderDocument;
  photoDataUrl?: string;
  originalPhotoDataUrl?: string;
  checks?: QualityCheck[];
  paymentStatus?: PaymentStatus;
}): Application {
  const master = getDocument(input.document.id);
  const amount = master?.priceAed ?? 26.25;
  return upsertApplication({
    applicant: input.applicant,
    document: input.document,
    status: "new",
    paymentStatus: input.paymentStatus ?? "unpaid",
    amount,
    currency: "AED",
    photoDataUrl: input.photoDataUrl,
    originalPhotoDataUrl: input.originalPhotoDataUrl,
    checks: input.checks ?? [],
    freeRetakeUsed: false,
    processingMode: "hybrid",
  });
}
