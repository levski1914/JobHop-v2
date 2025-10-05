"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { api, setAuth } from "@/lib/api";

type User = {
  id: string;
  email: string;
  role: "worker" | "employer" | "admin";
};
type MeResp = {
  userId: string;
  email: string;
  role: User["role"];
  profile?: any;
};

type AuthCtx = {
  user?: User;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
};
const Ctx = createContext<AuthCtx>({
  loading: true,
  login: async () => {},
  logout: () => {},
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | undefined>();
  const [loading, setLoading] = useState(true);

  const loadMe = async () => {
    try {
      const t = localStorage.getItem("token");
      if (!t) {
        setUser(undefined);
        return;
      }
      setAuth(t);
      const { data } = await api.get<MeResp>("/users/me");
      setUser({ id: data.userId, email: data.email, role: data.role });
    } catch {
      setUser(undefined);
      localStorage.removeItem("token");
      setAuth(undefined);
    }
  };

  useEffect(() => {
    (async () => {
      await loadMe();
      setLoading(false);
    })();
  }, []);

  async function login(token: string) {
    localStorage.setItem("token", token);
    setAuth(token);
    await loadMe();
  }
  function logout() {
    localStorage.removeItem("token");
    setAuth(undefined);
    setUser(undefined);
    location.href = "/login";
  }
  async function refresh() {
    await loadMe();
  }

  return (
    <Ctx.Provider value={{ user, loading, login, logout, refresh }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  return useContext(Ctx);
}
