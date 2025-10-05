import { useAuth } from "@/app/provider/AuthProvider";
import Link from "next/link";
import React, { useEffect, useState } from "react";

type Props = {};

const Banner = (props: Props) => {
  const { user } = useAuth();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setHidden(localStorage.getItem("hideHomeBanner") === "1");
  }, []);

  if (hidden) return null;

  const employerCTA =
    user?.role === "employer"
      ? "/jobs/new"
      : user
        ? "/jobs" // логнат worker
        : "/login?next=/jobs/new"; // нелогнат
  return (
    <section className="relative overflow-hidden rounded-2xl border border-violet-300/60 bg-emerald-50 shadow-sm">
      <div className="absolute right-3 top-3">
        <button
          onClick={() => {
            localStorage.setItem("hideHomeBanner", "1");
            setHidden(true);
          }}
          className="rounded-md px-2 py-1 text-xs text-gray-500 hover:bg-white/60"
          aria-label="Скрий банера"
        >
          Скрий
        </button>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[1.2fr_0.8fr]">
        {/* Chat bubble */}
        <div className="flex items-start">
          <div className="mr-3 mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
            💬
          </div>
          <div className="max-w-xl rounded-3xl bg-white px-5 py-4 shadow-sm ring-1 ring-black/5">
            <p className="text-xs text-gray-500">JobHop пита:</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900 leading-tight">
              Здравей! Имаш свободен ден?
            </h2>
            <p className="mt-1 text-gray-700 leading-relaxed">
              Виж кои обяви можеш да хванеш още днес. Почасово, за ден или за
              уикенда — <span className="font-medium">решаваш ти</span>!
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Разгледай обявите
              </Link>
              {(user?.role === "employer" || !user) && (
                <Link
                  href={employerCTA}
                  className="inline-flex items-center justify-center rounded-lg border border-emerald-300 bg-white px-4 py-2 font-medium text-emerald-700 hover:bg-emerald-50"
                >
                  Пусни обява
                </Link>
              )}
            </div>
          </div>
        </div>
        {/* Илюстративна колона (SVG) */}
        <div className="hidden select-none items-end justify-end md:flex">
          <div className="relative">
            <svg
              viewBox="0 0 240 180"
              className="h-40 w-auto"
              role="img"
              aria-label="Илюстрация на календар и работа"
            >
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
              </defs>
              <rect
                x="10"
                y="20"
                width="140"
                height="100"
                rx="10"
                fill="white"
                stroke="#e5e7eb"
              />
              <rect
                x="20"
                y="30"
                width="120"
                height="14"
                rx="3"
                fill="url(#g1)"
              />
              <rect
                x="20"
                y="52"
                width="90"
                height="10"
                rx="2"
                fill="#d1fae5"
              />
              <rect
                x="20"
                y="68"
                width="110"
                height="10"
                rx="2"
                fill="#dbeafe"
              />
              <rect
                x="20"
                y="84"
                width="75"
                height="10"
                rx="2"
                fill="#fef3c7"
              />
              <g>
                <rect
                  x="165"
                  y="40"
                  width="60"
                  height="60"
                  rx="12"
                  fill="#10b981"
                  opacity=".15"
                />
                <circle cx="195" cy="70" r="22" fill="#10b981" />
                <path
                  d="M186 70 l7 7 12 -14"
                  stroke="white"
                  strokeWidth="4"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
              <g>
                <circle cx="40" cy="150" r="12" fill="#10b981" />
                <circle cx="70" cy="150" r="12" fill="#38bdf8" />
                <circle cx="100" cy="150" r="12" fill="#34d399" />
              </g>
            </svg>
            <div className="absolute -bottom-2 -right-2 h-10 w-10 rounded-full bg-white shadow ring-1 ring-black/5" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;
