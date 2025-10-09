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
      style={{
        maxWidth: 420,
        margin: "80px auto",
        boxShadow: "0 2px 5px 2px blue",
        borderRadius: "10px",
      }}
    >
      <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          <h2 className="mt-10 text-center text-3xl font-bold tracking-tight text-indigo-600">
            Регистрация
          </h2>
        </div>

        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
          <form
            action="#"
            method="POST"
            onSubmit={onSubmit}
            className="space-y-6"
          >
            <div>
              <label
                htmlFor="name"
                className="block text-sm/6 font-medium text-indigo-600"
              >
                Име
              </label>
              <div className="mt-2">
                <input
                  id="name"
                  type="name"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="email"
                  className="block w-full rounded-md border border-indigo-600 bg-white/5 px-3 py-1.5 text-base text-indigo-600 outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="email"
                className="block text-sm/6 font-medium text-indigo-600"
              >
                Имейл адрес
              </label>
              <div className="mt-2">
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="block w-full rounded-md border border-indigo-600 bg-white/5 px-3 py-1.5 text-base text-indigo-600 outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm/6 font-medium text-indigo-600"
                >
                  Парола
                </label>
              </div>

              <div className="mt-2">
                <input
                  id="password"
                  type="password"
                  name="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="block w-full rounded-md border border-indigo-600 bg-white/5 px-3 py-1.5 text-base text-indigo-600 outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6"
                />
              </div>
            </div>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
            >
              <option value="worker">Търся смени</option>
              <option value="employer">Предлагам смени</option>
            </select>
            {err && <p style={{ color: "crimson" }}>{err}</p>}
            <div>
              <button
                type="submit"
                className="flex w-full justify-center rounded-md bg-indigo-500 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              >
                Sign in
              </button>
            </div>
          </form>

          <p className="mt-10 text-center text-sm/6 text-indigo-600">
            Вече имаш акаунт ?
            <a
              href="/login"
              className="font-semibold text-indigo-600 hover:text-indigo-300"
            >
              Влез тук!
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
