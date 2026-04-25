"use client";

import { useEffect, useState } from "react";
import RABEditor from "@/components/RABEditor";
import { RABCategory } from "@/types/rab";
import { CATEGORIES } from "@/lib/categories";

export default function NewRABPage() {
  const [mounted, setMounted] = useState(false);
  const [category, setCategory] = useState<RABCategory>("perencanaan_lt150");

  useEffect(() => {
    setMounted(true);
    // Baca query param untuk preselect kategori
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    if (cat && cat in CATEGORIES) {
      setCategory(cat as RABCategory);
    }
  }, []);

  if (!mounted) return <div className="text-slate-500 text-sm">Memuat…</div>;

  return <RABEditor defaultCategory={category} />;
}
