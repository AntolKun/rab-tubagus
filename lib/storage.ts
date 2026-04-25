"use client";

import { RABDocument } from "@/types/rab";

const STORAGE_KEY = "rab_documents_v1";
const COUNTER_KEY = "rab_invoice_counter_v1";

export function getAllDocs(): RABDocument[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as RABDocument[];
  } catch {
    return [];
  }
}

export function getDoc(id: string): RABDocument | null {
  return getAllDocs().find((d) => d.id === id) || null;
}

export function saveDoc(doc: RABDocument): void {
  const docs = getAllDocs();
  const idx = docs.findIndex((d) => d.id === doc.id);
  const now = new Date().toISOString();
  doc.updatedAt = now;
  if (idx === -1) {
    doc.createdAt = doc.createdAt || now;
    docs.push(doc);
  } else {
    docs[idx] = doc;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
}

export function deleteDoc(id: string): void {
  const docs = getAllDocs().filter((d) => d.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
}

export function generateId(): string {
  return (
    Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
  );
}

// Counter invoice per tahun, disimpan di localStorage agar urut
const ROMAN: Record<number, string> = {
  1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI",
  7: "VII", 8: "VIII", 9: "IX", 10: "X", 11: "XI", 12: "XII",
};

export function generateInvoiceNumber(prefix = "INV/TKC"): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = ROMAN[now.getMonth() + 1];

  let counter = 1;
  try {
    const raw = localStorage.getItem(COUNTER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.year === year) {
        counter = (parsed.counter || 0) + 1;
      }
    }
    localStorage.setItem(
      COUNTER_KEY,
      JSON.stringify({ year, counter })
    );
  } catch {
    // ignore
  }

  return `${prefix}/${month}/${year}/${String(counter).padStart(3, "0")}`;
}
