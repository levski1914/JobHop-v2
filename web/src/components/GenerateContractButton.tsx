"use client";
import { useState } from "react";
import { api } from "@/lib/api";

export default function GenerateContractButton({
  applicationId,
  payload,
}: {
  applicationId: string;
  payload: any;
}) {
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState<string | null>(null);

  async function onGenerate() {
    setLoading(true);
    try {
      const { data } = await api.post(
        `/contracts/${applicationId}/generate`,
        payload
      );
      setUrl(data?.url || null);
      // ако бекенд записва в application.contractUrl, можеш просто да рефрешнеш списъка вместо да държиш url локално
    } catch (e: any) {
      alert(e?.response?.data?.message || "Грешка при генериране на договор");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        className="btn btn-primary cursor-pointer text-indigo-600 border border-indigo-600 p-2 hover:bg-indigo-600 hover:text-white"
        disabled={loading}
        onClick={onGenerate}
      >
        Генерирай договор (PDF)
      </button>
      {url && (
        <a className="text-blue-600 underline" href={url} target="_blank">
          Свали PDF
        </a>
      )}
    </div>
  );
}
