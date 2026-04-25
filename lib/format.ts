// Format Rupiah: Rp1.234.567 (tanpa decimal kecuali diminta)
export function formatRupiah(value: number, withSymbol = true): string {
  if (!isFinite(value)) value = 0;
  const rounded = Math.round(value);
  const str = new Intl.NumberFormat("id-ID").format(rounded);
  return withSymbol ? `Rp${str}` : str;
}

// Format angka biasa dengan separator titik (untuk volume/luas)
export function formatNumber(value: number, decimals = 2): string {
  if (!isFinite(value)) value = 0;
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(value);
}

// Format tanggal Indonesia: 10 April 2026
const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function formatTanggalID(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

// Terbilang Indonesia (dengan kata "rupiah" di akhir)
const SATUAN = [
  "", "satu", "dua", "tiga", "empat", "lima",
  "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas",
];

function terbilangSub(n: number): string {
  if (n < 12) return SATUAN[n];
  if (n < 20) return terbilangSub(n - 10) + " belas";
  if (n < 100) {
    return (
      terbilangSub(Math.floor(n / 10)) +
      " puluh" +
      (n % 10 ? " " + terbilangSub(n % 10) : "")
    );
  }
  if (n < 200) return "seratus" + (n - 100 ? " " + terbilangSub(n - 100) : "");
  if (n < 1000) {
    return (
      terbilangSub(Math.floor(n / 100)) +
      " ratus" +
      (n % 100 ? " " + terbilangSub(n % 100) : "")
    );
  }
  if (n < 2000) return "seribu" + (n - 1000 ? " " + terbilangSub(n - 1000) : "");
  if (n < 1_000_000) {
    return (
      terbilangSub(Math.floor(n / 1000)) +
      " ribu" +
      (n % 1000 ? " " + terbilangSub(n % 1000) : "")
    );
  }
  if (n < 1_000_000_000) {
    return (
      terbilangSub(Math.floor(n / 1_000_000)) +
      " juta" +
      (n % 1_000_000 ? " " + terbilangSub(n % 1_000_000) : "")
    );
  }
  if (n < 1_000_000_000_000) {
    return (
      terbilangSub(Math.floor(n / 1_000_000_000)) +
      " miliar" +
      (n % 1_000_000_000 ? " " + terbilangSub(n % 1_000_000_000) : "")
    );
  }
  return (
    terbilangSub(Math.floor(n / 1_000_000_000_000)) +
    " triliun" +
    (n % 1_000_000_000_000
      ? " " + terbilangSub(n % 1_000_000_000_000)
      : "")
  );
}

export function terbilang(n: number): string {
  if (!isFinite(n) || n <= 0) return "Nol rupiah";
  const result = terbilangSub(Math.floor(n)).trim();
  return result.charAt(0).toUpperCase() + result.slice(1) + " rupiah";
}
