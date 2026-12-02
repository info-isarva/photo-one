"use client";

import { useEffect, useState } from "react";
import {
  getAdminSession,
  getApplications,
  getDocuments,
  subscribeStore,
  type AdminSession,
  type Application,
} from "@/lib/app-store";
import type { DocumentOption } from "@/lib/documents";

export function useApplications() {
  const [apps, setApps] = useState<Application[]>([]);
  useEffect(() => {
    const refresh = () => setApps(getApplications());
    refresh();
    return subscribeStore(refresh);
  }, []);
  return apps;
}

export function useDocuments(opts?: { activeOnly?: boolean }) {
  const activeOnly = opts?.activeOnly ?? false;
  const [docs, setDocs] = useState<DocumentOption[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const refresh = () => {
      setDocs(getDocuments({ activeOnly }));
      setReady(true);
    };
    refresh();
    return subscribeStore(refresh);
  }, [activeOnly]);
  return { docs, ready };
}

export function useAdminSession() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const refresh = () => {
      setSession(getAdminSession());
      setReady(true);
    };
    refresh();
    return subscribeStore(refresh);
  }, []);
  return { session, ready };
}
