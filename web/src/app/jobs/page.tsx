"use client";
import { useEffect, useMemo, useState } from "react";
import { api, setAuth } from "@/lib/api";
import JobCard from "@/components/JobCard";
import { INCOME_CATEGORIES } from "@jobhop/shared";

type Job = {
  _id: string;
  title: string;
  description: string;
  grossAmount: number;
  incomeCategory?: "service_25" | "creative_40" | "agri_60";
  incomeType?: "service_25_npr" | "authors_40_npr" | "agri_60_npr";
};

function normalizeCat(j: Job) {
  if (j.incomeCategory) return j.incomeCategory;
  switch (j.incomeType) {
    case "authors_40_npr":
      return "creative_40";
    case "agri_60_npr":
      return "agri_60";
    default:
      return "service_25";
  }
}

import Filters from "@/components/Filters";
import Banner from "@/components/Banner";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) setAuth(t);
    api
      .get("/jobs")
      .then((r) => setJobs(r.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      const title = j.title.toLowerCase();
      const okQ = q ? title.includes(q.toLowerCase()) : true;
      const catNorm = normalizeCat(j);
      const okCat = cat ? catNorm === cat : true;
      const okMin = min ? j.grossAmount >= Number(min) : true;
      const okMax = max ? j.grossAmount <= Number(max) : true;
      return okQ && okCat && okMin && okMax;
    });
  }, [jobs, q, cat, min, max]);

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12 lg:col-span-12">
        <Banner />
      </div>
      <div className="col-span-12 lg:col-span-3">
        <Filters
          q={q}
          setQ={setQ}
          cat={cat}
          setCat={setCat}
          min={min}
          setMin={setMin}
          max={max}
          setMax={setMax}
        />
      </div>
      <div className="col-span-12 lg:col-span-9">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-semibold">Обяви</h1>
          <span className="text-sm text-gray-500">
            {filtered.length} резултата
          </span>
        </div>
        {loading ? (
          <p>Зареждане…</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {filtered.map((j) => {
              const catNorm = normalizeCat(j);
              const sub = INCOME_CATEGORIES[catNorm].title;
              return (
                <JobCard
                  key={j._id}
                  title={j.title}
                  description={j.description}
                  gross={j.grossAmount}
                  subtitle={sub}
                  href={`/jobs/${j._id}`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
