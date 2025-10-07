// web/app/employer/jobs/[jobId]/applications/page.tsx  (или съответния ти routes setup)
"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import GenerateContractButton from "@/components/GenerateContractButton";

export default function ApplicationsForJob({ params }: any) {
  const { jobId } = params;
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await api.get(`/applications/job/${jobId}`);
    setItems(data);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, [jobId]);

  async function setStatus(id: string, status: "accepted" | "rejected") {
    await api.patch(`/applications/${id}/status`, { status });
    await load();
  }

  return (
    <div className="space-y-3">
      {loading && <div>Зареждане…</div>}
      {!loading &&
        items.map((app) => (
          <div
            key={app._id}
            className="border rounded p-3 flex justify-between items-center"
          >
            <div>
              <div className="font-medium">
                {app.candidateId?.profile?.name || app.candidateId?.email}
              </div>
              <div className="text-sm opacity-70">Статус: {app.status}</div>
            </div>
            <div className="space-x-2">
              <button
                className="btn btn-primary"
                onClick={() => setStatus(app._id, "accepted")}
              >
                Приеми
              </button>
              <button
                className="btn"
                onClick={() => setStatus(app._id, "rejected")}
              >
                Откажи
              </button>
            </div>
            <GenerateContractButton
              applicationId={app._id}
              payload={{
                employerName: job.employerName || "Фирма",
                candidateName:
                  app.candidateId?.profile?.name || app.candidateId?.email,
                jobTitle: job.title,
                gross: job.grossAmount,
                net: job.netPreview, // ако имаш от BE или сметни локално
                npr:
                  job.incomeCategory === "service_25"
                    ? 0.25
                    : job.incomeCategory === "creative_40"
                      ? 0.4
                      : 0.6,
                taxRate: 0.1,
              }}
            />
          </div>
        ))}
    </div>
  );
}
