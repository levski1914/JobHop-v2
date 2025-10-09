"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import GenerateContractButton from "@/components/GenerateContractButton";
import EscrowDeposit from "@/components/EscrowDeposit";
import ReleaseButton from "@/components/ReleaseButton";
import { Empty } from "@/components/Empty";
import StatusBadge from "@/components/StatusBadge";

export default function EmployerPanel() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [appsByJob, setAppsByJob] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get("/jobs/me");
    setJobs(data || []);
    const all: Record<string, any[]> = {};
    for (const j of data || []) {
      const res = await api.get(`/applications/job/${j._id}`);
      all[j._id] = res.data || [];
    }
    setAppsByJob(all);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading)
    return <div className="animate-pulse text-zinc-500">Зареждане…</div>;
  if (!jobs.length)
    return (
      <Empty
        title="Нямате обяви"
        hint="Пуснете нова обява от секция „Обяви → Пусни обява“."
      />
    );

  const fmt = (d?: string) => (d ? new Date(d).toLocaleString() : "");

  return (
    <div className="space-y-6">
      {jobs.map((job) => {
        const apps = appsByJob[job._id] || [];
        const seatsLeft = Math.max(
          0,
          (job.seats ?? 1) - (job.acceptedCount ?? 0)
        );

        return (
          <div key={job._id} className="rounded-2xl border p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-lg font-semibold">{job.title}</div>
                <div className="mt-1 flex items-center gap-2 text-sm text-zinc-600">
                  <StatusBadge status={job.status} />
                  <span>
                    Места: {job.acceptedCount}/{job.seats}
                  </span>
                  <span>· Брутно: {job.grossAmount} лв</span>
                </div>
              </div>
              <div className="text-right text-xs text-zinc-500">
                {fmt(job.dateFrom)} — {fmt(job.dateTo)}
              </div>
            </div>

            <div className="mt-3">
              {apps.length === 0 ? (
                <div className="rounded-xl border border-dashed p-4 text-sm text-zinc-500">
                  Няма кандидатури към тази обява.
                </div>
              ) : (
                <div className="space-y-3">
                  {apps.map((a: any) => {
                    const name =
                      a?.candidateId?.profile?.name ||
                      a?.candidateId?.email ||
                      "Кандидат";

                    const canAccept = a.status === "applied" && seatsLeft > 0;
                    const canReject = a.status === "applied";
                    const canGen = a.status === "accepted";
                    const canPay = a.status === "contract_generated";
                    const canRelease =
                      a.status === "completed" &&
                      a?.candidateId?.stripe?.accountId;

                    const disableWhile = (id: string) => busy === id;
                    const run = (fn: () => Promise<any>) => async () => {
                      try {
                        setBusy(a._id);
                        await fn();
                        await load();
                      } catch (e: any) {
                        alert(e?.response?.data?.message || "Грешка");
                      } finally {
                        setBusy(null);
                      }
                    };

                    const Stepper = () => (
                      <div className="mt-2 flex flex-wrap gap-1 text-xs">
                        {[
                          "applied",
                          "accepted",
                          "contract_generated",
                          "completed",
                          "paid",
                        ].map((s) => (
                          <span
                            key={s}
                            className={`px-2 py-0.5 rounded-full border ${
                              a.status === s
                                ? "bg-blue-100 border-blue-400"
                                : "border-zinc-300"
                            }`}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    );

                    return (
                      <div key={a._id} className="rounded-xl border p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-medium">{name}</div>
                            <div className="mt-1 flex items-center gap-2 text-sm text-zinc-600">
                              <StatusBadge status={a.status} />
                            </div>
                            <Stepper />
                          </div>

                          {/* Контроли за applied */}
                          {(canAccept || canReject) && (
                            <div className="flex flex-wrap gap-2">
                              {canAccept && (
                                <button
                                  className="btn btn-primary"
                                  disabled={disableWhile(a._id)}
                                  onClick={run(() =>
                                    api.patch(`/applications/${a._id}/status`, {
                                      status: "accepted",
                                    })
                                  )}
                                >
                                  Приеми
                                </button>
                              )}
                              {canReject && (
                                <button
                                  className="btn"
                                  disabled={disableWhile(a._id)}
                                  onClick={run(() =>
                                    api.patch(`/applications/${a._id}/status`, {
                                      status: "rejected",
                                    })
                                  )}
                                >
                                  Откажи
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Блок: accepted → генериране на договор */}
                        {canGen && (
                          <div className="mt-3 space-y-2">
                            <GenerateContractButton
                              applicationId={a._id}
                              payload={{
                                employerName: job.employerName || "Фирма",
                                candidateName: name,
                                jobTitle: job.title,
                                gross: job.grossAmount,
                                net: job.net,
                                npr:
                                  job.incomeCategory === "service_25"
                                    ? 0.25
                                    : job.incomeCategory === "creative_40"
                                      ? 0.4
                                      : 0.6,
                                taxRate: 0.1,
                              }}
                            />
                            <button
                              className="btn"
                              disabled={disableWhile(a._id)}
                              onClick={run(() =>
                                api.patch(`/applications/${a._id}/status`, {
                                  status: "contract_generated",
                                })
                              )}
                            >
                              Маркирай „договор генериран“
                            </button>
                          </div>
                        )}

                        {/* Блок: contract_generated → депозит + mark completed */}
                        {canPay && (
                          <div className="mt-3 space-y-2">
                            <EscrowDeposit
                              jobId={job._id}
                              amount={job.grossAmount}
                              employerId={job.employerId}
                            />
                            <button
                              className="btn"
                              disabled={disableWhile(a._id)}
                              onClick={run(() =>
                                api.patch(`/applications/${a._id}/status`, {
                                  status: "completed",
                                })
                              )}
                            >
                              Маркирай „изпълнено“
                            </button>
                          </div>
                        )}

                        {/* Блок: completed → освобождаване към кандидата */}
                        {canRelease && (
                          <div className="mt-3">
                            <ReleaseButton
                              applicationId={a._id}
                              jobId={job._id}
                              candidateId={a.candidateId._id}
                              candidateAccountId={
                                a.candidateId.stripe.accountId
                              }
                              amount={job.grossAmount}
                            />
                          </div>
                        )}

                        {/* Инфо за платено */}
                        {a.status === "paid" && (
                          <div className="mt-2 text-sm font-medium text-emerald-700">
                            Изплатено ✔
                          </div>
                        )}

                        {/* Fallback – винаги да има нещо видимо */}
                        {!canAccept &&
                          !canGen &&
                          !canPay &&
                          !canRelease &&
                          a.status !== "paid" && (
                            <div className="mt-2 text-sm text-zinc-500">
                              Статус: {a.status}
                            </div>
                          )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
