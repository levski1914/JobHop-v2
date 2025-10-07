"use client";
import { useEffect, useState } from "react";
import { useAuth } from "../provider/AuthProvider";
import { redirect } from "next/navigation";
import CandidatePanel from "./candidatePanel/page";
import EmployerPanel from "./employerPanel/page";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<"settings" | "jobs" | "apps">("settings");

  useEffect(() => {
    if (!loading && !user) redirect("/login");
  }, [loading, user]);

  if (!user) return <div className="text-zinc-500">Моля, изчакай…</div>;

  const isEmployer = user?.role === "employer";
  const isCandidate = user?.role === "candidate" || user?.role === "worker";

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-4 text-3xl font-semibold">Моят профил</h1>

      <div className="mb-4 flex gap-2">
        <button
          className={`btn hover:text-indigo-600 hover:underline cursor-pointer ${tab === "settings" ? "btn-primary" : ""}`}
          onClick={() => setTab("settings")}
        >
          Настройки
        </button>
        {isEmployer && (
          <button
            className={`btn hover:text-indigo-600 hover:underline cursor-pointer ${tab === "jobs" ? "btn-primary" : ""}`}
            onClick={() => setTab("jobs")}
          >
            Мои обяви
          </button>
        )}
        {isCandidate && (
          <button
            className={`btn hover:text-indigo-600 hover:underline cursor-pointer ${tab === "apps" ? "btn-primary" : ""}`}
            onClick={() => setTab("apps")}
          >
            Кандидатури
          </button>
        )}
      </div>

      {tab === "settings" && (
        <div className="rounded-2xl border p-4 text-zinc-600">
          {/* оставям твоите полета/логика от по-рано */}
          Настройките си остават както досега (редовен студент, осигуряване, тип
          доход и т.н.).
        </div>
      )}

      {tab === "jobs" && isEmployer && <EmployerPanel />}
      {tab === "apps" && isCandidate && <CandidatePanel />}
    </div>
  );
}
