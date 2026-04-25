"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import RABEditor from "@/components/RABEditor";
import { getDoc } from "@/lib/storage";
import { RABDocument } from "@/types/rab";

export default function EditRABPage() {
  const params = useParams();
  const id = params?.id as string;
  const [doc, setDoc] = useState<RABDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const found = getDoc(id);
    if (!found) setNotFound(true);
    else setDoc(found);
    setLoading(false);
  }, [id]);

  if (loading) {
    return <div className="text-slate-500 text-sm">Memuat dokumen…</div>;
  }

  if (notFound) {
    return (
      <div className="card p-8 text-center">
        <h2 className="font-semibold text-slate-900 mb-2">
          Dokumen tidak ditemukan
        </h2>
        <p className="text-sm text-slate-500 mb-4">
          ID dokumen tidak ada di penyimpanan perangkat ini.
        </p>
        <a href="/" className="btn-primary inline-flex">
          Kembali ke Daftar
        </a>
      </div>
    );
  }

  return <RABEditor initial={doc!} />;
}
