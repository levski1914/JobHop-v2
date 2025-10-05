"use client";
import { useEffect, useState } from "react";
import { api, setAuth } from "@/lib/api";
import { useAuth } from "@/app/provider/AuthProvider";
import { useRouter } from "next/navigation";
export default function NewJobPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationText, setLocationText] = useState("");
  const [dateFrom, setDateFrom] = useState("2025-10-05T10:00");
  const [dateTo, setDateTo] = useState("2025-10-05T18:00");
  const [hours, setHours] = useState(8);
  const [grossAmount, setGrossAmount] = useState(50);
  const [incomeType, setIncomeType] = useState<
    "service_25_npr" | "authors_40_npr" | "agri_60_npr"
  >("service_25_npr");
  const [incomeCategory, setIncomeCategory] = useState<
    "service_25" | "creative_40" | "agri_60"
  >("service_25");

  const [msg, setMsg] = useState<string | undefined>();
  const { user, loading } = useAuth();

  // 👇 Guard: само логнат employer
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/jobs/new");
      return;
    }
    if (user.role !== "employer") {
      router.replace("/jobs");
      return;
    }
  }, [user, loading, router]);

  if (loading || !user || user.role !== "employer") {
    return <p>Зареждане…</p>;
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(undefined);
    const t = localStorage.getItem("token");
    if (t) setAuth(t);
    try {
      const { data } = await api.post("/jobs", {
        title,
        description,
        locationText,
        dateFrom: new Date(dateFrom).toISOString(),
        dateTo: new Date(dateTo).toISOString(),
        hours: Number(hours),
        grossAmount: Number(grossAmount),
        incomeCategory,
      });
      setMsg("Създадена обява: " + data._id);
    } catch (e: any) {
      setMsg(e?.response?.data?.message || "Грешка при създаване");
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: "40px auto" }}>
      <h1>Нова обява</h1>
      <form onSubmit={submit} style={{ display: "grid", gap: 8 }}>
        <input
          placeholder="Заглавие"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="Описание"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          placeholder="Адрес/локация"
          value={locationText}
          onChange={(e) => setLocationText(e.target.value)}
        />
        <label>
          От:{" "}
          <input
            type="datetime-local"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
        </label>
        <label>
          До:{" "}
          <input
            type="datetime-local"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </label>
        <input
          type="number"
          placeholder="Часове"
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
        />
        <input
          type="number"
          placeholder="Брутно (лв)"
          value={grossAmount}
          onChange={(e) => setGrossAmount(Number(e.target.value))}
        />

        <select
          value={incomeCategory}
          onChange={(e) => setIncomeCategory(e.target.value as any)}
        >
          <option value="service_25">🧰 Физическа / помощна работа</option>
          <option value="creative_40">💻 Креативна / дигитална работа</option>
          <option value="agri_60">🌾 Селскостопанска работа</option>
        </select>
        <button type="submit">Публикувай</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  );
}
