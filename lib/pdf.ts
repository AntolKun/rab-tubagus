"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { RABDocument, calcLuas, calcJumlahHarga, calcTotal } from "@/types/rab";
import { CATEGORIES } from "./categories";
import { COMPANY } from "./company";
import { formatRupiah, formatNumber, formatTanggalID, terbilang } from "./format";

const NAVY: [number, number, number] = [30, 58, 138]; // tailwind brand
const HEADER_BG: [number, number, number] = [219, 234, 254]; // light blue
const TOTAL_BG: [number, number, number] = [191, 219, 254];

export function generatePDF(doc: RABDocument): jsPDF {
  const meta = CATEGORIES[doc.category];
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;

  // ---------- HEADER LOGO + NAMA PERUSAHAAN ----------
  drawLogo(pdf, margin, 12);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.setTextColor(...NAVY);
  pdf.text("TUBAGUS", margin + 18, 17);
  pdf.text("KENCANA", margin + 18, 22);
  pdf.setFontSize(8);
  pdf.setTextColor(120, 120, 120);
  pdf.text("CORPORATION", margin + 18, 26);

  // ---------- INFO KLIEN ----------
  let y = 42;
  pdf.setFontSize(10);
  pdf.setTextColor(0, 0, 0);

  const labelX = margin;
  const sepX = margin + 32;
  const valueX = margin + 36;

  const infoRows: [string, string][] = [
    ["Judul", doc.client.judul || "-"],
    ["Nama", doc.client.nama || "-"],
    ["Alamat", doc.client.alamat || "-"],
    ["Nomor Telepon", doc.client.nomorTelepon || "-"],
    ["Email", doc.client.email || "-"],
  ];

  infoRows.forEach(([label, value]) => {
    pdf.setFont("helvetica", "bold");
    pdf.text(label, labelX, y);
    pdf.setFont("helvetica", "normal");
    pdf.text(":", sepX, y);
    pdf.text(value, valueX, y);
    y += 5;
  });

  y += 2;
  const invoiceRows: [string, string][] = [
    ["Nomor Invoice", doc.client.nomorInvoice || "-"],
    ["Tanggal", formatTanggalID(doc.client.tanggal) || "-"],
  ];
  invoiceRows.forEach(([label, value]) => {
    pdf.setFont("helvetica", "bold");
    pdf.text(label, labelX, y);
    pdf.setFont("helvetica", "normal");
    pdf.text(":", sepX, y);
    pdf.text(value, valueX, y);
    y += 5;
  });

  // ---------- TABEL ITEM (BREAKDOWN) ----------
  y += 4;

  const showJumlahLantai = meta.fields.jumlahLantai;
  const showTinggi = meta.fields.tinggi;

  // Bangun header dinamis sesuai kategori
  const head: string[] = ["No", "Item Pekerjaan", "Satuan", "Panjang", "Lebar"];
  if (showTinggi) head.push("Tinggi");
  if (showJumlahLantai) head.push("Jml Lantai");
  head.push("Volume", "Harga Satuan", "Jumlah");

  const body = doc.items.map((item, idx) => {
    const row: (string | number)[] = [
      idx + 1,
      item.nama,
      item.satuan,
      item.panjang ? formatNumber(item.panjang) : "-",
      item.lebar ? formatNumber(item.lebar) : "-",
    ];
    if (showTinggi) row.push(item.tinggi ? formatNumber(item.tinggi) : "-");
    if (showJumlahLantai)
      row.push(item.jumlahLantai ? formatNumber(item.jumlahLantai, 0) : "-");
    row.push(
      formatNumber(calcLuas(item)),
      formatRupiah(item.hargaSatuan),
      formatRupiah(calcJumlahHarga(item))
    );
    return row;
  });

  autoTable(pdf, {
    startY: y,
    head: [head],
    body,
    theme: "grid",
    margin: { left: margin, right: margin },
    styles: {
      fontSize: 8,
      cellPadding: 1.8,
      lineColor: [180, 180, 180],
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: HEADER_BG,
      textColor: [0, 0, 0],
      fontStyle: "bold",
      halign: "center",
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 8 },
      1: { cellWidth: "auto" },
      2: { halign: "center", cellWidth: 12 },
      3: { halign: "right" },
      4: { halign: "right" },
    },
    didParseCell: (data) => {
      // Right-align numeric columns
      if (data.section === "body") {
        const lastIdx = head.length - 1;
        if (
          data.column.index === lastIdx ||
          data.column.index === lastIdx - 1 ||
          data.column.index === lastIdx - 2
        ) {
          data.cell.styles.halign = "right";
        }
      }
    },
  });

  // ---------- BARIS TOTAL ----------
  const total = calcTotal(doc.items);
  // @ts-ignore - autoTable injects lastAutoTable on doc internals
  let afterTableY = (pdf as any).lastAutoTable.finalY + 5;

  // Cek butuh halaman baru atau tidak
  if (afterTableY > pageHeight - 80) {
    pdf.addPage();
    afterTableY = margin + 10;
  }

  autoTable(pdf, {
    startY: afterTableY,
    body: [
      ["TOTAL", formatRupiah(total)],
      [
        { content: `Terbilang : ${terbilang(total)}`, colSpan: 2, styles: { fontStyle: "italic", halign: "center" } } as any,
      ],
    ],
    theme: "grid",
    margin: { left: margin, right: margin },
    styles: {
      fontSize: 10,
      cellPadding: 2.5,
      fillColor: TOTAL_BG,
      lineColor: [180, 180, 180],
      lineWidth: 0.1,
    },
    columnStyles: {
      0: { fontStyle: "bold", halign: "left" },
      1: { fontStyle: "bold", halign: "right" },
    },
  });

  // ---------- KETENTUAN ----------
  // @ts-ignore
  let ky = (pdf as any).lastAutoTable.finalY + 8;

  if (ky > pageHeight - 70) {
    pdf.addPage();
    ky = margin + 10;
  }

  pdf.setFontSize(9);
  pdf.setTextColor(0, 0, 0);

  const drawSection = (label: string, body: string) => {
    pdf.setFont("helvetica", "bolditalic");
    pdf.text(label, margin, ky);
    pdf.setFont("helvetica", "normal");
    pdf.text(":", margin + 38, ky);
    const split = pdf.splitTextToSize(body, pageWidth - margin * 2 - 42);
    pdf.text(split, margin + 42, ky);
    ky += split.length * 4 + 4;
  };

  drawSection(
    "Ketentuan Pembayaran",
    COMPANY.ketentuanPembayaranDefault
  );
  drawSection(
    "Ketentuan Pembatalan",
    COMPANY.ketentuanPembatalanDefault
  );

  // Pembayaran ke
  pdf.setFont("helvetica", "bolditalic");
  pdf.text("Pembayaran ke", margin, ky);
  pdf.setFont("helvetica", "normal");
  pdf.text(":", margin + 38, ky);
  ky += 5;

  const bankRows: [string, string][] = [
    ["Bank", COMPANY.bank.name],
    ["No Rekening", COMPANY.bank.accountNumber],
    ["Atas Nama", COMPANY.bank.accountHolder],
  ];
  bankRows.forEach(([l, v]) => {
    pdf.text(l, margin, ky);
    pdf.text(":", margin + 38, ky);
    pdf.text(v, margin + 42, ky);
    ky += 4.5;
  });

  // ---------- CATATAN ----------
  ky += 3;
  if (ky > pageHeight - 35) {
    pdf.addPage();
    ky = margin + 10;
  }
  pdf.setFont("helvetica", "bolditalic");
  pdf.text("Catatan:", margin, ky);
  ky += 4;
  pdf.setFont("helvetica", "italic");
  pdf.setFontSize(8.5);
  const catatan = pdf.splitTextToSize(
    COMPANY.catatanDefault,
    pageWidth - margin * 2
  );
  pdf.text(catatan, margin, ky);
  ky += catatan.length * 4 + 4;

  // ---------- FOOTER PERUSAHAAN ----------
  if (ky > pageHeight - 35) {
    pdf.addPage();
    ky = margin + 10;
  }
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9);
  pdf.text(COMPANY.name, margin, ky);
  ky += 4.5;
  pdf.setFont("helvetica", "italic");
  pdf.setFontSize(8.5);
  const footerRows: [string, string][] = [
    ["Alamat Kantor", COMPANY.address],
    ["Nomor Telepon", COMPANY.phone],
    ["Email", COMPANY.email],
    ["Website", COMPANY.website],
  ];
  footerRows.forEach(([l, v]) => {
    pdf.text(l, margin, ky);
    pdf.text(":", margin + 28, ky);
    pdf.text(v, margin + 32, ky);
    ky += 4;
  });

  return pdf;
}

// Logo sederhana mirip yg di contoh: kotak navy dengan rumah merah & kuning
function drawLogo(pdf: jsPDF, x: number, y: number) {
  // background gedung navy
  pdf.setFillColor(...NAVY);
  pdf.rect(x, y, 14, 16, "F");

  // atap merah (segitiga sederhana pakai triangle)
  pdf.setFillColor(220, 38, 38);
  pdf.triangle(x + 2, y + 7, x + 8, y + 2, x + 14, y + 7, "F");

  // jendela kuning
  pdf.setFillColor(250, 204, 21);
  pdf.rect(x + 4, y + 9, 2, 2, "F");
  pdf.rect(x + 8, y + 9, 2, 2, "F");
  pdf.rect(x + 4, y + 12, 2, 2, "F");
  pdf.rect(x + 8, y + 12, 2, 2, "F");
}

export function downloadPDF(doc: RABDocument) {
  const pdf = generatePDF(doc);
  const safeName = (doc.client.nama || "client")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  pdf.save(`Penawaran_${safeName}_${doc.client.nomorInvoice.replace(/\//g, "-")}.pdf`);
}

export function previewPDF(doc: RABDocument): string {
  const pdf = generatePDF(doc);
  return pdf.output("dataurlstring");
}
