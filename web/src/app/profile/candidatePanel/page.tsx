"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import RateUser from "@/components/RateUser";
import { Empty } from "@/components/Empty";
import StatusBadge from "@/components/StatusBadge";
import Link from "next/link";
type AppItem = {
  _id: string;
  status: string;
  contractUrl?: string;
  jobId?: {
    _id: string;
    title: string;
    employerId?: string;
    employerName?: string;
    grossAmount: number;
    dateFrom?: string;
    dateTo?: string;
    incomeCategory?: "service_25" | "creative_40" | "agri_60";
  };
};
export default function CandidatePanel() {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/applications/me");
      setApps(data || []);
    } catch (e: any) {
      alert(
        e?.response?.data?.message || "Грешка при зареждане на кандидатури"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);
  if (loading)
    return <div className="animate-pulse text-zinc-500">Зареждане…</div>;
  if (!apps.length)
    return (
      <Empty
        title="Нямате кандидатури"
        hint="Разгледайте текущите обяви и кандидатствайте."
      />
    );

  const fmt = (d?: string) => (d ? new Date(d).toLocaleString() : "");

  return (
    <div className="space-y-4">
      {apps.map((a) => {
        const job = a.jobId!;
        const canDownload =
          ["contract_generated", "completed", "paid"].includes(a.status) &&
          a.contractUrl;
        const canRate = a.status === "paid" && job?.employerId;

        return (
          <div key={a._id} className="rounded-2xl border p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-base font-semibold">{job.title}</div>
                <div className="mt-1 flex items-center gap-2 text-sm text-zinc-600">
                  <StatusBadge status={a.status} />
                  <span>Брутно: {job.grossAmount} лв</span>
                  {job.incomeCategory && (
                    <span>
                      · НПР:{" "}
                      {job.incomeCategory.replace("_", " ").replace("_", " ")}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right text-xs text-zinc-500">
                {fmt(job.dateFrom)} — {fmt(job.dateTo)}
              </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-zinc-50 p-3 text-sm">
                <div className="font-medium text-zinc-700">Договор</div>
                {canDownload ? (
                  <a
                    className="mt-1 inline-block text-blue-600 underline"
                    href={a.contractUrl}
                    target="_blank"
                  >
                    Изтегли PDF
                  </a>
                ) : (
                  <div className="mt-1 text-zinc-500">
                    Очаква се генериране от работодателя
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-zinc-50 p-3 text-sm">
                <div className="font-medium text-zinc-700">Обява</div>
                <Link
                  className="mt-1 inline-block text-blue-600 underline"
                  href={`/jobs/${job._id}`}
                >
                  Виж детайли
                </Link>
              </div>
            </div>

            {canRate && (
              <div className="mt-3">
                <RateUser toUserId={job.employerId!} jobId={job._id} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
