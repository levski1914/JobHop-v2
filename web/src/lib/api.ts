// lib/api.ts
import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE,
});

// inject token on each request (from localStorage at call time)
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token)
      if (config.headers) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
  }
  return config;
});

// 401 → login (respect .skipAuthRedirect)
api.interceptors.response.use(
  (r) => r,
  (err) => {
    const skip = (err?.config as any)?.skipAuthRedirect;
    if (err?.response?.status === 401 && !skip) {
      localStorage.removeItem("token");
      if (typeof window !== "undefined") location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// optional: unified call helper (returns data directly)
export async function call<T = any>(...args: Parameters<typeof api>) {
  const res = await api(...args);
  return res.data as T;
}

// keep your existing setter (useful after login)
export function setAuth(token?: string) {
  if (token) api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  else delete api.defaults.headers.common["Authorization"];
}
