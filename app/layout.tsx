import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RAB Tubagus Kencana Corporation",
  description: "Sistem Rencana Anggaran Biaya — Tubagus Kencana Corporation",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen">
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  );
}

function Header() {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <a href="/" className="flex items-center gap-3">
          <Logo />
          <div className="leading-tight">
            <div className="font-bold text-brand text-sm">TUBAGUS KENCANA</div>
            <div className="text-[10px] text-slate-500 tracking-widest">
              CORPORATION
            </div>
          </div>
        </a>
        <nav className="flex items-center gap-2">
          <a href="/" className="btn-ghost">
            Daftar RAB
          </a>
          <a href="/rab/new" className="btn-primary">
            + Buat RAB
          </a>
        </nav>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg width="34" height="38" viewBox="0 0 34 38" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="6" width="30" height="30" fill="#1e3a8a" rx="2" />
      <polygon points="2,12 17,2 32,12" fill="#dc2626" />
      <rect x="8" y="16" width="4" height="4" fill="#facc15" />
      <rect x="14" y="16" width="4" height="4" fill="#facc15" />
      <rect x="20" y="16" width="4" height="4" fill="#facc15" />
      <rect x="8" y="22" width="4" height="4" fill="#facc15" />
      <rect x="14" y="22" width="4" height="4" fill="#facc15" />
      <rect x="20" y="22" width="4" height="4" fill="#facc15" />
    </svg>
  );
}
