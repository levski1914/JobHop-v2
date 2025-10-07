// web/components/ReleaseButton.tsx
"use client";
import { useState } from "react";
import { api } from "@/lib/api";

export default function ReleaseButton({
  applicationId,
  jobId,
  candidateId,
  candidateAccountId,
  amount,
}: {
  applicationId: string;
  jobId: string;
  candidateId: string;
  candidateAccountId: string;
  amount: number;
}) {
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState(false);

  async function release() {
    setLoading(true);
    try {
      await api.post("/payments/release", {
        applicationId,
        jobId,
        candidateId,
        candidateAccountId,
        amount,
      });
      setOk(true);
    } catch (e: any) {
      alert(e?.response?.data?.message || "Release error");
    } finally {
      setLoading(false);
    }
  }

  if (ok) return <div className="text-green-600">Освободено ✔</div>;
  return (
    <button className="btn btn-primary" onClick={release} disabled={loading}>
      Освободи плащане
    </button>
  );
}
