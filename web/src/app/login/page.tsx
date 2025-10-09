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
      style={{
        maxWidth: 420,
        margin: "80px auto",
        boxShadow: "0 2px 5px 2px blue",
        borderRadius: "10px",
      }}
    >
      {/* <h1>Вход</h1> */}
      {/* <form onSubmit={onSubmit}>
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

        <button type="submit" className="border">
          Влез
        </button>
      </form> */}
      {/* <a href="/register">Нямаш акаунт?</a> */}
      <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          <h2 className="mt-10 text-center text-3xl font-bold tracking-tight text-indigo-600">
            Влез в платформата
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
                <div className="text-sm">
                  <a
                    href="#"
                    className="font-semibold text-indigo-600 hover:text-indigo-300"
                  >
                    Забравена парола?
                  </a>
                </div>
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
            {err && <p style={{ color: "crimson" }}>{err}</p>}
            <div>
              <button
                type="submit"
                className="flex w-full justify-center rounded-md bg-indigo-500 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              >
                Влез
              </button>
            </div>
          </form>

          <p className="mt-10 text-center text-sm/6 text-indigo-600">
            Нямаш регистрация, още?
            <a
              href="/register"
              className="font-semibold text-indigo-600 hover:text-indigo-300"
            >
              Регистрирай се ТУК!
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
