import { CategoryMeta } from "@/types/rab";

export const CATEGORIES: Record<string, CategoryMeta> = {
  perencanaan_gt150: {
    id: "perencanaan_gt150",
    label: "Perencanaan / Desain (Luas > 150 m²)",
    shortLabel: "Perencanaan > 150 m²",
    description:
      "Penawaran jasa desain untuk bangunan luas total > 150 m². Mencakup gambar arsitektur, struktur, MEP, detail, 3D, dan RAB.",
    fields: {
      panjang: true,
      lebar: true,
      tinggi: false,
      jumlahLantai: true,
    },
    defaultHargaSatuan: 100000,
    // Sumber: sheet "pernc > 150 m2" — basemen + lantai (panjang*lebar*jumlah lantai)
    // Catatan: sheet pakai harga 10jt; ini terlihat seperti placeholder. Kita pakai 100rb
    // sesuai contoh PDF (Rp100.000/m²). User bisa edit.
    defaultItems: [
      {
        nama: "Basement",
        satuan: "m²",
        rumusLuas: "pxl",
        hargaSatuan: 100000,
      },
      {
        nama: "Lantai",
        satuan: "m²",
        rumusLuas: "pxlxl",
        hargaSatuan: 100000,
      },
    ],
  },

  perencanaan_lt150: {
    id: "perencanaan_lt150",
    label: "Perencanaan / Desain (Luas ≤ 150 m²)",
    shortLabel: "Perencanaan ≤ 150 m²",
    description:
      "Penawaran jasa desain untuk bangunan luas total ≤ 150 m². Per lantai dihitung terpisah (basement, lantai 1, 2, 3).",
    fields: {
      panjang: true,
      lebar: true,
      tinggi: false,
      jumlahLantai: false,
    },
    defaultHargaSatuan: 100000,
    // Sumber: sheet "pernc < 150 m2"
    defaultItems: [
      { nama: "Basement", satuan: "m²", rumusLuas: "pxl", hargaSatuan: 100000 },
      { nama: "Lantai 1", satuan: "m²", rumusLuas: "pxl", hargaSatuan: 100000 },
      { nama: "Lantai 2", satuan: "m²", rumusLuas: "pxl", hargaSatuan: 100000 },
      { nama: "Lantai 3", satuan: "m²", rumusLuas: "pxl", hargaSatuan: 100000 },
    ],
  },

  fisik_modern: {
    id: "fisik_modern",
    label: "Pembangunan Fisik (Modern)",
    shortLabel: "Fisik Modern",
    description:
      "RAB pembangunan fisik gaya modern. Mencakup bangunan utama, pagar, gerbang, plat, talud, kolam renang, pendopo, paving, landscape.",
    fields: {
      panjang: true,
      lebar: true,
      tinggi: true,
      jumlahLantai: false,
    },
    defaultHargaSatuan: 0,
    // Sumber: sheet "fisik ( modern )"
    defaultItems: [
      { nama: "Basement", satuan: "m²", rumusLuas: "pxl" },
      { nama: "Lantai 1", satuan: "m²", rumusLuas: "pxl" },
      { nama: "Lantai 2", satuan: "m²", rumusLuas: "pxl" },
      { nama: "Lantai 3", satuan: "m²", rumusLuas: "pxl" },
      { nama: "Panjang pagar samping kanan", satuan: "m'", rumusLuas: "p" },
      { nama: "Panjang pagar samping kiri", satuan: "m'", rumusLuas: "p" },
      { nama: "Panjang pagar belakang", satuan: "m'", rumusLuas: "p" },
      {
        nama: "Panjang pagar depan dikurangi gerbang",
        satuan: "m'",
        rumusLuas: "p",
      },
      { nama: "Gerbang", satuan: "m²", rumusLuas: "pxl" },
      { nama: "Plat per lantai", satuan: "m³", rumusLuas: "pxlxh" },
      { nama: "Pondasi talud", satuan: "m'", rumusLuas: "pxlxh" },
      { nama: "Timbunan", satuan: "m²", rumusLuas: "pxlxh" },
      { nama: "Kolam renang", satuan: "m³", rumusLuas: "pxlxh" },
      { nama: "Pendopo", satuan: "Ls", rumusLuas: "pxl" },
      { nama: "Paving", satuan: "m²", rumusLuas: "pxlxh" },
      { nama: "Landscape", satuan: "m²", rumusLuas: "pxlxh" },
    ],
  },

  fisik_klasik: {
    id: "fisik_klasik",
    label: "Pembangunan Fisik (Klasik)",
    shortLabel: "Fisik Klasik",
    description:
      "RAB pembangunan fisik gaya klasik. Item identik dengan modern, harga satuan dapat berbeda.",
    fields: {
      panjang: true,
      lebar: true,
      tinggi: true,
      jumlahLantai: false,
    },
    defaultHargaSatuan: 0,
    // Sumber: sheet "fisik ( klasik )" — item identik dengan modern
    defaultItems: [
      { nama: "Basement", satuan: "m²", rumusLuas: "pxl" },
      { nama: "Lantai 1", satuan: "m²", rumusLuas: "pxl" },
      { nama: "Lantai 2", satuan: "m²", rumusLuas: "pxl" },
      { nama: "Lantai 3", satuan: "m²", rumusLuas: "pxl" },
      { nama: "Panjang pagar samping kanan", satuan: "m'", rumusLuas: "p" },
      { nama: "Panjang pagar samping kiri", satuan: "m'", rumusLuas: "p" },
      { nama: "Panjang pagar belakang", satuan: "m'", rumusLuas: "p" },
      {
        nama: "Panjang pagar depan dikurangi gerbang",
        satuan: "m'",
        rumusLuas: "p",
      },
      { nama: "Gerbang", satuan: "m²", rumusLuas: "pxl" },
      { nama: "Plat per lantai", satuan: "m³", rumusLuas: "pxlxh" },
      { nama: "Pondasi talud", satuan: "m'", rumusLuas: "pxlxh" },
      { nama: "Timbunan", satuan: "m²", rumusLuas: "pxlxh" },
      { nama: "Kolam renang", satuan: "m³", rumusLuas: "pxlxh" },
      { nama: "Pendopo", satuan: "Ls", rumusLuas: "pxl" },
      { nama: "Paving", satuan: "m²", rumusLuas: "pxlxh" },
      { nama: "Landscape", satuan: "m²", rumusLuas: "pxlxh" },
    ],
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);
