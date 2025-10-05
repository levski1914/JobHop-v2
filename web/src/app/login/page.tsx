"use client";
import { useEffect, useState } from "react";
import { api, setAuth } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useAuth } from "../provider/AuthProvider";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | undefined>();
  const router = useRouter();
  const { login } = useAuth();
  const { user, loading } = useAuth();
  useEffect(() => {
    if (!loading && user) router.push("/jobs");
  }, [loading, user]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(undefined);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      await login(data.access_token);
      router.push("/jobs");
    } catch (e: any) {
      setErr(e?.response?.data?.message || "Грешни данни");
    }
  }

  return (
    <div
      style={{ maxWidth: 420, margin: "80px auto", border: "1px solid black" }}
    >
      <h1>Вход</h1>
      <form onSubmit={onSubmit}>
        <input
          className="border"
          placeholder="Имейл"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="border"
          placeholder="Парола"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {err && <p style={{ color: "crimson" }}>{err}</p>}
        <button type="submit" className="border">
          Влез
        </button>
      </form>
      <a href="/register">Нямаш акаунт?</a>
    </div>
  );
}
