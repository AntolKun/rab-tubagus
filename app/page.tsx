"use client";

import { useEffect, useState } from "react";
import { RABDocument, calcTotal } from "@/types/rab";
import { getAllDocs, deleteDoc } from "@/lib/storage";
import { CATEGORIES } from "@/lib/categories";
import { formatRupiah, formatTanggalID } from "@/lib/format";
import { downloadPDF } from "@/lib/pdf";
import { CATEGORY_LIST } from "@/lib/categories";

export default function HomePage() {
  const [docs, setDocs] = useState<RABDocument[]>([]);
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setMounted(true);
    refresh();
  }, []);

  function refresh() {
    setDocs(
      getAllDocs().sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
    );
  }

  function handleDelete(id: string, nama: string) {
    if (!confirm(`Hapus RAB untuk "${nama}"? Tindakan ini tidak bisa dibatalkan.`))
      return;
    deleteDoc(id);
    refresh();
  }

  if (!mounted) {
    return <div className="text-slate-500 text-sm">Memuat…</div>;
  }

  const filtered = docs.filter((d) => {
    if (filter !== "all" && d.category !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        d.client.nama?.toLowerCase().includes(q) ||
        d.client.judul?.toLowerCase().includes(q) ||
        d.client.nomorInvoice?.toLowerCase().includes(q) ||
        d.client.alamat?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Daftar RAB</h1>
          <p className="text-sm text-slate-500 mt-1">
            Total {docs.length} dokumen tersimpan di perangkat ini.
          </p>
        </div>
        <a href="/rab/new" className="btn-primary">
          + Buat RAB Baru
        </a>
      </div>

      {/* Quick start: kategori */}
      {docs.length === 0 && (
        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 mb-1">
            Mulai dari kategori
          </h2>
          <p className="text-sm text-slate-500 mb-4">
            Pilih jenis penawaran yang ingin dibuat:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CATEGORY_LIST.map((c) => (
              <a
                key={c.id}
                href={`/rab/new?category=${c.id}`}
                className="border border-slate-200 hover:border-brand rounded-lg p-4 transition-colors group"
              >
                <div className="font-semibold text-slate-900 group-hover:text-brand">
                  {c.label}
                </div>
                <div className="text-xs text-slate-500 mt-1">{c.description}</div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Filter / search */}
      {docs.length > 0 && (
        <div className="card p-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Cari nama klien, judul, atau no. invoice…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input flex-1"
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input sm:w-64"
          >
            <option value="all">Semua kategori</option>
            {CATEGORY_LIST.map((c) => (
              <option key={c.id} value={c.id}>
                {c.shortLabel}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* List */}
      {filtered.length === 0 && docs.length > 0 && (
        <div className="card p-8 text-center text-slate-500 text-sm">
          Tidak ada dokumen yang cocok dengan filter.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((d) => {
          const meta = CATEGORIES[d.category];
          const total = calcTotal(d.items);
          return (
            <div key={d.id} className="card p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-[10px] font-semibold uppercase tracking-wide bg-brand/10 text-brand px-2 py-1 rounded">
                  {meta?.shortLabel || "—"}
                </span>
                <span className="text-xs text-slate-400">
                  {formatTanggalID(d.client.tanggal)}
                </span>
              </div>
              <h3 className="font-semibold text-slate-900 leading-tight">
                {d.client.judul || "(Tanpa judul)"}
              </h3>
              <div className="text-sm text-slate-600 mt-1">
                {d.client.nama || "—"}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {d.client.alamat || "—"}
              </div>
              <div className="text-xs text-slate-500 mt-2 font-mono">
                {d.client.nomorInvoice}
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100">
                <div className="text-[11px] text-slate-500">Total</div>
                <div className="text-lg font-bold text-brand">
                  {formatRupiah(total)}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`/rab/${d.id}`}
                  className="btn-secondary text-xs px-3 py-1.5"
                >
                  Edit
                </a>
                <button
                  onClick={() => downloadPDF(d)}
                  className="btn-primary text-xs px-3 py-1.5"
                >
                  Export PDF
                </button>
                <button
                  onClick={() => handleDelete(d.id, d.client.nama)}
                  className="btn-ghost text-xs px-3 py-1.5 text-red-600 hover:bg-red-50 ml-auto"
                >
                  Hapus
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
