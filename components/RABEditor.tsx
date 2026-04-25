"use client";

import { useState, useMemo, useEffect } from "react";
import {
  RABDocument,
  RABItem,
  RABCategory,
  ClientInfo,
  calcLuas,
  calcJumlahHarga,
  calcTotal,
  calcTotalLuas,
} from "@/types/rab";
import { CATEGORIES } from "@/lib/categories";
import { saveDoc, generateId, generateInvoiceNumber } from "@/lib/storage";
import { downloadPDF } from "@/lib/pdf";
import { formatRupiah, formatNumber, terbilang } from "@/lib/format";

interface Props {
  initial?: RABDocument;
  defaultCategory?: RABCategory;
}

export default function RABEditor({ initial, defaultCategory }: Props) {
  const [category, setCategory] = useState<RABCategory>(
    initial?.category || defaultCategory || "perencanaan_lt150"
  );
  const meta = CATEGORIES[category];

  const [client, setClient] = useState<ClientInfo>(
    initial?.client || {
      judul: "",
      nama: "",
      alamat: "",
      nomorTelepon: "",
      email: "",
      nomorInvoice: "",
      tanggal: new Date().toISOString().split("T")[0],
    }
  );

  const [items, setItems] = useState<RABItem[]>(
    initial?.items || buildDefaultItems(category)
  );

  const [savedFlash, setSavedFlash] = useState(false);

  // Auto-generate nomor invoice kalau belum ada (mode create)
  useEffect(() => {
    if (!initial && !client.nomorInvoice) {
      setClient((c) => ({ ...c, nomorInvoice: generateInvoiceNumber() }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Saat ganti kategori → reset items ke default kategori baru (kalau user belum input)
  function handleChangeCategory(next: RABCategory) {
    if (
      items.length > 0 &&
      !confirm(
        "Mengganti kategori akan mengganti daftar item ke template kategori baru. Lanjut?"
      )
    ) {
      return;
    }
    setCategory(next);
    setItems(buildDefaultItems(next));
  }

  function updateItem(id: string, patch: Partial<RABItem>) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  function addItem() {
    setItems((prev) => [
      ...prev,
      {
        id: generateId(),
        nama: "",
        satuan: "m²",
        panjang: 0,
        lebar: 0,
        tinggi: 0,
        jumlahLantai: 1,
        rumusLuas: meta.fields.tinggi ? "pxlxh" : "pxl",
        luasManual: 0,
        hargaSatuan: meta.defaultHargaSatuan,
      },
    ]);
  }

  function moveItem(idx: number, dir: -1 | 1) {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= items.length) return;
    const next = [...items];
    [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
    setItems(next);
  }

  const totalLuas = useMemo(() => calcTotalLuas(items), [items]);
  const total = useMemo(() => calcTotal(items), [items]);

  function handleSave(): RABDocument {
    const doc: RABDocument = {
      id: initial?.id || generateId(),
      category,
      client,
      items,
      createdAt: initial?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveDoc(doc);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
    return doc;
  }

  function handleSaveAndExit() {
    const doc = handleSave();
    window.location.href = `/rab/${doc.id}`;
  }

  function handleExport() {
    const doc = handleSave();
    downloadPDF(doc);
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {initial ? "Edit RAB" : "Buat RAB Baru"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{meta.description}</p>
        </div>
        <a href="/" className="btn-ghost text-sm">
          ← Kembali
        </a>
      </div>

      {/* Kategori */}
      <section className="card p-5">
        <h2 className="font-semibold text-slate-900 mb-3">Kategori RAB</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {Object.values(CATEGORIES).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleChangeCategory(c.id)}
              className={`text-left p-3 rounded-lg border transition-colors ${
                category === c.id
                  ? "border-brand bg-brand/5"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div
                className={`text-sm font-semibold ${
                  category === c.id ? "text-brand" : "text-slate-800"
                }`}
              >
                {c.label}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Info Klien */}
      <section className="card p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Informasi Klien</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Judul Proyek">
            <input
              className="input"
              value={client.judul}
              onChange={(e) => setClient({ ...client, judul: e.target.value })}
              placeholder="contoh: Rumah Klasik 2 Lantai dan Basement"
            />
          </Field>
          <Field label="Nama Klien">
            <input
              className="input"
              value={client.nama}
              onChange={(e) => setClient({ ...client, nama: e.target.value })}
              placeholder="contoh: Ibu Fitri Annisa Nuur Mahmudah"
            />
          </Field>
          <Field label="Alamat">
            <input
              className="input"
              value={client.alamat}
              onChange={(e) => setClient({ ...client, alamat: e.target.value })}
              placeholder="Bandar Lampung"
            />
          </Field>
          <Field label="Nomor Telepon">
            <input
              className="input"
              value={client.nomorTelepon}
              onChange={(e) =>
                setClient({ ...client, nomorTelepon: e.target.value })
              }
              placeholder="-"
            />
          </Field>
          <Field label="Email">
            <input
              className="input"
              value={client.email}
              onChange={(e) => setClient({ ...client, email: e.target.value })}
              placeholder="-"
            />
          </Field>
          <Field label="Nomor Invoice">
            <div className="flex gap-2">
              <input
                className="input flex-1 font-mono"
                value={client.nomorInvoice}
                onChange={(e) =>
                  setClient({ ...client, nomorInvoice: e.target.value })
                }
              />
              <button
                type="button"
                onClick={() =>
                  setClient({
                    ...client,
                    nomorInvoice: generateInvoiceNumber(),
                  })
                }
                className="btn-secondary text-xs whitespace-nowrap"
                title="Generate ulang nomor invoice"
              >
                ↻ Generate
              </button>
            </div>
          </Field>
          <Field label="Tanggal">
            <input
              type="date"
              className="input"
              value={client.tanggal}
              onChange={(e) =>
                setClient({ ...client, tanggal: e.target.value })
              }
            />
          </Field>
        </div>
      </section>

      {/* Tabel Items */}
      <section className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900">Item Pekerjaan</h2>
          <button onClick={addItem} className="btn-secondary text-sm">
            + Tambah Item
          </button>
        </div>

        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-2 py-2 text-left font-semibold w-10">No</th>
                <th className="px-2 py-2 text-left font-semibold min-w-[180px]">
                  Nama Item
                </th>
                <th className="px-2 py-2 text-left font-semibold w-16">
                  Satuan
                </th>
                {meta.fields.panjang && (
                  <th className="px-2 py-2 text-right font-semibold w-20">
                    Panjang
                  </th>
                )}
                {meta.fields.lebar && (
                  <th className="px-2 py-2 text-right font-semibold w-20">
                    Lebar
                  </th>
                )}
                {meta.fields.tinggi && (
                  <th className="px-2 py-2 text-right font-semibold w-20">
                    Tinggi
                  </th>
                )}
                {meta.fields.jumlahLantai && (
                  <th className="px-2 py-2 text-right font-semibold w-20">
                    Jml Lantai
                  </th>
                )}
                <th className="px-2 py-2 text-right font-semibold w-20">
                  Volume
                </th>
                <th className="px-2 py-2 text-right font-semibold w-32">
                  Harga Satuan
                </th>
                <th className="px-2 py-2 text-right font-semibold w-32">
                  Jumlah
                </th>
                <th className="px-2 py-2 w-20"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  idx={idx}
                  totalRows={items.length}
                  meta={meta}
                  onChange={(patch) => updateItem(item.id, patch)}
                  onRemove={() => removeItem(item.id)}
                  onMove={(dir) => moveItem(idx, dir)}
                />
              ))}
              {items.length === 0 && (
                <tr>
                  <td
                    colSpan={12}
                    className="text-center text-slate-400 py-8 text-sm"
                  >
                    Belum ada item. Klik "Tambah Item" untuk mulai.
                  </td>
                </tr>
              )}
            </tbody>
            {items.length > 0 && (
              <tfoot className="bg-slate-50 font-semibold">
                <tr>
                  <td
                    colSpan={countCols(meta) - 3}
                    className="px-2 py-2 text-right"
                  >
                    Total Luas
                  </td>
                  <td className="px-2 py-2 text-right text-slate-700">
                    {formatNumber(totalLuas)}
                  </td>
                  <td colSpan={3}></td>
                </tr>
                <tr>
                  <td
                    colSpan={countCols(meta) - 1}
                    className="px-2 py-3 text-right text-base"
                  >
                    HARGA PERKIRAAN
                  </td>
                  <td className="px-2 py-3 text-right text-base text-brand">
                    {formatRupiah(total)}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {items.length > 0 && (
          <div className="mt-4 text-xs italic text-slate-500">
            Terbilang: {terbilang(total)}
          </div>
        )}
      </section>

      {/* Action bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-lg z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="text-sm">
            <span className="text-slate-500">Total: </span>
            <span className="font-bold text-brand text-lg">
              {formatRupiah(total)}
            </span>
            {savedFlash && (
              <span className="ml-3 text-green-600 text-xs font-medium">
                ✓ Tersimpan
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} className="btn-secondary">
              Simpan
            </button>
            <button onClick={handleSaveAndExit} className="btn-secondary hidden sm:inline-flex">
              Simpan & Tutup
            </button>
            <button onClick={handleExport} className="btn-primary">
              Simpan & Export PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function buildDefaultItems(cat: RABCategory): RABItem[] {
  const meta = CATEGORIES[cat];
  return meta.defaultItems.map((t) => ({
    id: generateId(),
    nama: t.nama,
    satuan: t.satuan,
    panjang: 0,
    lebar: 0,
    tinggi: 0,
    jumlahLantai: cat === "perencanaan_gt150" ? 2 : 1,
    rumusLuas: t.rumusLuas,
    luasManual: 0,
    hargaSatuan: t.hargaSatuan ?? meta.defaultHargaSatuan,
  }));
}

function countCols(meta: ReturnType<typeof getMetaPlaceholder>): number {
  // No, Nama, Satuan + (panjang,lebar,tinggi,lantai) + Volume, Harga, Jumlah, Action
  let n = 3 + 3 + 1; // base: no, nama, satuan, volume, harga, jumlah, action
  if (meta.fields.panjang) n++;
  if (meta.fields.lebar) n++;
  if (meta.fields.tinggi) n++;
  if (meta.fields.jumlahLantai) n++;
  return n;
}
function getMetaPlaceholder() {
  return CATEGORIES.perencanaan_lt150;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

interface ItemRowProps {
  item: RABItem;
  idx: number;
  totalRows: number;
  meta: (typeof CATEGORIES)[keyof typeof CATEGORIES];
  onChange: (patch: Partial<RABItem>) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
}

function ItemRow({
  item,
  idx,
  totalRows,
  meta,
  onChange,
  onRemove,
  onMove,
}: ItemRowProps) {
  const luas = calcLuas(item);
  const jumlah = calcJumlahHarga(item);

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50/50">
      <td className="px-2 py-2 text-center text-slate-500">{idx + 1}</td>
      <td className="px-2 py-2">
        <input
          className="input text-xs py-1.5"
          value={item.nama}
          onChange={(e) => onChange({ nama: e.target.value })}
        />
      </td>
      <td className="px-2 py-2">
        <input
          className="input text-xs py-1.5 text-center"
          value={item.satuan}
          onChange={(e) => onChange({ satuan: e.target.value })}
        />
      </td>
      {meta.fields.panjang && (
        <td className="px-2 py-2">
          <NumInput
            value={item.panjang}
            onChange={(v) => onChange({ panjang: v })}
          />
        </td>
      )}
      {meta.fields.lebar && (
        <td className="px-2 py-2">
          <NumInput
            value={item.lebar}
            onChange={(v) => onChange({ lebar: v })}
          />
        </td>
      )}
      {meta.fields.tinggi && (
        <td className="px-2 py-2">
          <NumInput
            value={item.tinggi}
            onChange={(v) => onChange({ tinggi: v })}
          />
        </td>
      )}
      {meta.fields.jumlahLantai && (
        <td className="px-2 py-2">
          <NumInput
            value={item.jumlahLantai}
            onChange={(v) => onChange({ jumlahLantai: v })}
          />
        </td>
      )}
      <td className="px-2 py-2 text-right text-slate-700 tabular-nums">
        {formatNumber(luas)}
      </td>
      <td className="px-2 py-2">
        <NumInput
          value={item.hargaSatuan}
          onChange={(v) => onChange({ hargaSatuan: v })}
          align="right"
        />
      </td>
      <td className="px-2 py-2 text-right font-medium text-slate-900 tabular-nums">
        {formatRupiah(jumlah)}
      </td>
      <td className="px-2 py-2">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => onMove(-1)}
            className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
            title="Naik"
          >
            ↑
          </button>
          <button
            type="button"
            disabled={idx === totalRows - 1}
            onClick={() => onMove(1)}
            className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
            title="Turun"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="p-1 text-red-500 hover:text-red-700"
            title="Hapus"
          >
            ✕
          </button>
        </div>
      </td>
    </tr>
  );
}

function NumInput({
  value,
  onChange,
  align = "right",
}: {
  value: number;
  onChange: (v: number) => void;
  align?: "left" | "right";
}) {
  const [local, setLocal] = useState(value === 0 ? "" : String(value));

  useEffect(() => {
    setLocal(value === 0 ? "" : String(value));
  }, [value]);

  return (
    <input
      type="text"
      inputMode="decimal"
      className={`input text-xs py-1.5 ${
        align === "right" ? "text-right" : ""
      }`}
      value={local}
      onChange={(e) => {
        const raw = e.target.value.replace(/[^\d.,]/g, "").replace(",", ".");
        setLocal(e.target.value);
        const num = parseFloat(raw);
        onChange(isNaN(num) ? 0 : num);
      }}
      onBlur={() => {
        if (local === "" || local === "-") setLocal("");
      }}
    />
  );
}
