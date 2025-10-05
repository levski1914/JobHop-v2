import axios from "axios";

export const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_BASE });

api.interceptors.response.use(
  (r) => r,
  (err) => {
    // ако заявката е маркирана като "skipAuthRedirect", не редиректваме
    const skip = (err?.config as any)?.skipAuthRedirect;
    if (err?.response?.status === 401 && !skip) {
      localStorage.removeItem("token");
      if (typeof window !== "undefined") location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export function setAuth(token?: string) {
  if (token) api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  else delete api.defaults.headers.common["Authorization"];
}
