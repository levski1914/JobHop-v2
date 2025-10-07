"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"candidate" | "employer">("candidate");
  const [err, setErr] = useState<string | undefined>();
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(undefined);
    try {
      await api.post("/users", { email, password, role, name });
      router.push("/login");
    } catch (e: any) {
      setErr(e?.response?.data?.message || "Грешка при регистрация");
    }
  }

  return (
    <div
      style={{ maxWidth: 420, margin: "80px auto", border: "1px solid black" }}
    >
      <h1>Регистрация</h1>
      <form onSubmit={onSubmit}>
        <input
          placeholder="Име"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          placeholder="Имейл"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          placeholder="Парола"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <select value={role} onChange={(e) => setRole(e.target.value as any)}>
          <option value="worker">Търся смени</option>
          <option value="employer">Предлагам смени</option>
        </select>
        {err && <p style={{ color: "crimson" }}>{err}</p>}
        <button type="submit">Създай</button>
      </form>
    </div>
  );
}
