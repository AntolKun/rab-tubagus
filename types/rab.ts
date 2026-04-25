// Tipe data untuk seluruh aplikasi RAB

export type RABCategory =
  | "perencanaan_gt150"
  | "perencanaan_lt150"
  | "fisik_modern"
  | "fisik_klasik";

export interface CategoryMeta {
  id: RABCategory;
  label: string;
  shortLabel: string;
  description: string;
  // Kolom mana yang aktif di kategori ini
  fields: {
    panjang: boolean;
    lebar: boolean;
    tinggi: boolean;
    jumlahLantai: boolean;
  };
  // Default item bawaan dari sheet (template)
  defaultItems: RABItemTemplate[];
  // Default harga satuan acuan
  defaultHargaSatuan: number;
}

export interface RABItemTemplate {
  nama: string;
  satuan: string;
  // formula: cara hitung luas/volume
  // 'pxl' = panjang*lebar, 'pxlxl' = panjang*lebar*jumlahLantai,
  // 'pxlxh' = panjang*lebar*tinggi, 'p' = panjang saja, 'manual' = isi manual
  rumusLuas: "pxl" | "pxlxl" | "pxlxh" | "p" | "manual";
  hargaSatuan?: number;
}

export interface RABItem {
  id: string;
  nama: string;
  satuan: string;
  panjang: number;
  lebar: number;
  tinggi: number;
  jumlahLantai: number;
  rumusLuas: "pxl" | "pxlxl" | "pxlxh" | "p" | "manual";
  luasManual: number; // dipakai kalau rumusLuas === 'manual'
  hargaSatuan: number;
}

export interface ClientInfo {
  judul: string;
  nama: string;
  alamat: string;
  nomorTelepon: string;
  email: string;
  nomorInvoice: string;
  tanggal: string; // ISO yyyy-mm-dd
}

export interface RABDocument {
  id: string;
  category: RABCategory;
  client: ClientInfo;
  items: RABItem[];
  catatan?: string;
  createdAt: string;
  updatedAt: string;
}

// Helper untuk hitung luas per item
export function calcLuas(item: RABItem): number {
  switch (item.rumusLuas) {
    case "pxl":
      return (item.panjang || 0) * (item.lebar || 0);
    case "pxlxl":
      return (item.panjang || 0) * (item.lebar || 0) * (item.jumlahLantai || 0);
    case "pxlxh":
      return (item.panjang || 0) * (item.lebar || 0) * (item.tinggi || 0);
    case "p":
      return item.panjang || 0;
    case "manual":
      return item.luasManual || 0;
    default:
      return 0;
  }
}

export function calcJumlahHarga(item: RABItem): number {
  return calcLuas(item) * (item.hargaSatuan || 0);
}

export function calcTotal(items: RABItem[]): number {
  return items.reduce((sum, it) => sum + calcJumlahHarga(it), 0);
}

export function calcTotalLuas(items: RABItem[]): number {
  return items.reduce((sum, it) => sum + calcLuas(it), 0);
}
