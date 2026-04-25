// Info perusahaan — hardcode sesuai contoh PDF.
// Nanti tinggal pindah ke setting yang editable kalau perlu.

export const COMPANY = {
  name: "TUBAGUS KENCANA CORPORATION",
  shortName: "TUBAGUS KENCANA",
  address: "Jalan Karang Turi, Karang Anyar Lampung Selatan 35365",
  phone: "0852-8961-4804",
  email: "tubaguskencanacorp@gmail.com",
  website: "www.tubaguskencanacorp.id",
  bank: {
    name: "BCA",
    accountNumber: "8110565551",
    accountHolder: "AMBAR SAFITRI",
  },
  invoicePrefix: "INV/TKC",
  // Ketentuan default — bisa diedit per dokumen
  ketentuanPembayaranDefault:
    "Desain tampilan rumah dengan maksimal 3 kali revisi. Desain Free jika pembangunan dilakukan oleh tim TUBAGUS KENCANA CORPORATION.",
  ketentuanPembatalanDefault:
    "Mengingat jika transaksi dibatalkan oleh pembeli, uang muka yang telah dibayarkan dianggap hangus dan tidak dapat dikembalikan.",
  catatanDefault:
    "Mohon melakukan pembayaran sesuai dengan jadwal yang telah ditentukan. Konfirmasi pembayaran dapat dikirimkan melalui email atau nomor telepon yang tertera.",
};
