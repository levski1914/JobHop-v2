"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api, setAuth } from "@/lib/api";
import { calcNet, INCOME_CATEGORIES } from "@jobhop/shared";

type Job = {
  _id: string;
  title: string;
  description: string;
  grossAmount: number;
  hours: number;
  incomeCategory?: "service_25" | "creative_40" | "agri_60";
  incomeType?: "service_25_npr" | "authors_40_npr" | "agri_60_npr";
  employerName?: string;
};

type Flags = { isStudentFullTime?: boolean; insuredElsewhere?: boolean };

function categoryFromJob(j?: Job): "service_25" | "creative_40" | "agri_60" {
  if (!j) return "service_25";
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

export default function JobDetail() {
  const { id } = useParams() as { id: string };
  const [job, setJob] = useState<Job>();
  const [flags, setFlags] = useState<Flags>({});
  const [err, setErr] = useState<string>();

  useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) setAuth(t);

    const jobPromise = api.get(`/jobs/${id}`);
    const mePromise = t
      ? api
          .get("/users/me", { /* @ts-ignore */ skipAuthRedirect: true })
          .catch(() => ({ data: null }))
      : Promise.resolve({ data: null });

    Promise.all([jobPromise, mePromise])
      .then(([jobRes, meRes]) => {
        setJob(jobRes.data);
        setFlags({
          isStudentFullTime: !!meRes?.data?.profile?.isStudentFullTime,
          insuredElsewhere: !!meRes?.data?.profile?.insuredElsewhere,
        });
      })
      .catch(() => setErr("Грешка при зареждане"));
  }, [id]);

  if (err) return <p>{err}</p>;
  if (!job) return <p>Зареждане…</p>;

  const catKey = categoryFromJob(job);
  const cat = INCOME_CATEGORIES[catKey];
  const { net, pit, social, npr } = calcNet(job.grossAmount, catKey, flags);
  const employer = job.employerName || "Анонимен работодател";

  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Breadcrumbs */}
      <div className="col-span-12 text-sm text-gray-500">
        <a href="/jobs" className="hover:underline">
          Обяви
        </a>
        <span className="mx-2">/</span>
        <span className="text-gray-700">{job.title}</span>
      </div>

      {/* LEFT – съдържание */}
      <section className="col-span-12 lg:col-span-7 space-y-4">
        <header className="bg-white border rounded-xl p-4">
          <h1 className="text-2xl font-semibold">{job.title}</h1>
          <p className="text-sm text-gray-500 mt-1">
            Компания: <b>{employer}</b>
          </p>
        </header>

        <article className="bg-white border rounded-xl p-5">
          <h2 className="text-lg font-semibold mb-2">Описание</h2>
          <p className="whitespace-pre-line leading-relaxed">
            {job.description}
          </p>
        </article>
      </section>

      {/* RIGHT – разбивка и CTA */}
      <aside className="col-span-12 lg:col-span-5">
        <div className="bg-white border rounded-xl p-4 sticky top-6">
          <div className="flex items-start justify-between">
            <div className="leading-6" style={{ lineHeight: "2" }}>
              <div className="text-sm text-gray-500">Категория</div>
              <div className="font-medium">{cat.title}</div>
              <div className="text-md text-gray-700 italic underline">
                Работно време
              </div>
            </div>

            <div className="text-right leading-6" style={{ lineHeight: "2" }}>
              <div className="text-sm text-gray-500">Брутно</div>
              <div className="text-lg font-semibold">
                {job.grossAmount.toFixed(2)} лв
              </div>
              <div className="text-lg underline italic">{job.hours} часа</div>
            </div>
          </div>

          <hr className="my-4" />

          <ul className="space-y-1 text-sm">
            <li className="flex justify-between">
              <span>НПР</span>
              <span>{(npr * 100).toFixed(0)}%</span>
            </li>
            <li className="flex justify-between">
              <span>Данък (10%)</span>
              <span>− {pit.toFixed(2)} лв</span>
            </li>
            <li className="flex justify-between">
              <span>Осигуровки (оценка)</span>
              <span>− {social.toFixed(2)} лв</span>
            </li>
          </ul>

          <div className="mt-3 p-3 rounded-lg bg-emerald-50 flex items-center justify-between">
            <div className="text-sm text-emerald-800">Ще получите (нето)</div>
            <div className="text-xl font-semibold text-emerald-900">
              {net.toFixed(2)} лв
            </div>
          </div>

          <button
            className="w-full mt-4 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
            onClick={() => alert("Кандидатстването идва в следващия спринт 🚀")}
          >
            Кандидатствай
          </button>

          <p className="text-xs text-gray-500 mt-2">
            * НПР = нормативно признати разходи. Осигуровките са ориентировъчни
            и зависят от профила ти.
          </p>
        </div>
      </aside>
    </div>
  );
}
