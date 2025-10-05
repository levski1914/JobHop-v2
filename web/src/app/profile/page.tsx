"use client";
import { useEffect, useState } from "react";
import { api, setAuth } from "@/lib/api";
import { useAuth } from "../provider/AuthProvider";
import { redirect } from "next/navigation";

type Profile = {
  isStudentFullTime?: boolean;
  insuredElsewhere?: boolean;
  incomeTypeDefault?: "service_25_npr" | "authors_40_npr" | "agri_60_npr";
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>({});
  const [msg, setMsg] = useState<string | undefined>();
  const { user, loading } = useAuth();
  useEffect(() => {
    if (!loading && !user) redirect("/login");
  }, [loading, user]);
  if (!user) return <p>Моля, изчакай…</p>;
  useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) setAuth(t);
    api
      .get("/users/me")
      .then(({ data }) => {
        setProfile({
          isStudentFullTime: data?.profile?.isStudentFullTime ?? false,
          insuredElsewhere: data?.profile?.insuredElsewhere ?? false,
          incomeTypeDefault:
            data?.profile?.incomeTypeDefault ?? "service_25_npr",
        });
      })
      .catch(() => setMsg("Грешка при зареждане на профил"));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(undefined);
    try {
      const { data } = await api.patch("/users/me", profile);
      // зареди обратно какво е в базата
      const me = await api.get("/users/me");
      setProfile({
        isStudentFullTime: !!me.data?.profile?.isStudentFullTime,
        insuredElsewhere: !!me.data?.profile?.insuredElsewhere,
        incomeTypeDefault:
          me.data?.profile?.incomeTypeDefault ?? "service_25_npr",
      });
      setMsg("Записано ✅");
    } catch (e: any) {
      setMsg(e?.response?.data?.message || "Грешка при запис");
    }
  }

  return (
    <div style={{ maxWidth: 560, margin: "40px auto" }}>
      <h1>Профил</h1>
      <form onSubmit={save} style={{ display: "grid", gap: 10 }}>
        <label>
          <input
            type="checkbox"
            checked={!!profile.isStudentFullTime}
            onChange={(e) =>
              setProfile((p) => ({ ...p, isStudentFullTime: e.target.checked }))
            }
          />{" "}
          Редовен студент
        </label>

        <label>
          <input
            type="checkbox"
            checked={!!profile.insuredElsewhere}
            onChange={(e) =>
              setProfile((p) => ({ ...p, insuredElsewhere: e.target.checked }))
            }
          />{" "}
          Осигурявам се на друго основание
        </label>

        <label>
          Тип доход:
          <select
            value={profile.incomeTypeDefault || "service_25_npr"}
            onChange={(e) =>
              setProfile((p) => ({
                ...p,
                incomeTypeDefault: e.target.value as any,
              }))
            }
          >
            <option value="service_25_npr">Услуга (НПР 25%)</option>
            <option value="authors_40_npr">Авторски (НПР 40%)</option>
            <option value="agri_60_npr">Земеделски (НПР 60%)</option>
          </select>
        </label>

        <button type="submit">Запази</button>
        {msg && <p>{msg}</p>}
      </form>
      <p style={{ opacity: 0.7, fontSize: 12 }}>
        Debug: isStudentFullTime={String(profile.isStudentFullTime)} |
        insuredElsewhere={String(profile.insuredElsewhere)} | incomeTypeDefault=
        {profile.incomeTypeDefault}
      </p>
    </div>
  );
}
