// web/components/ApplyButton.tsx
"use client";
import { useState } from "react";
import { api } from "@/lib/api"; // пътят към api.ts при теб

export default function ApplyButton({ jobId }: { jobId: string }) {
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState(false);

  async function onApply() {
    setLoading(true);
    try {
      await api.post(`/applications/${jobId}/apply`);
      setOk(true);
    } catch (e: any) {
      alert(e?.response?.data?.message || "Грешка при кандидатстване");
    } finally {
      setLoading(false);
    }
  }

  if (ok) return <div className="text-green-600">Кандидатствано ✔</div>;
  return (
    <button className="btn btn-primary" disabled={loading} onClick={onApply}>
      Кандидатствай
    </button>
  );
}
