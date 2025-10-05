"use client";

import { useAuth } from "@/app/provider/AuthProvider";
import Link from "next/link";

export default function AuthButtons() {
  const { user, loading, logout } = useAuth();

  if (loading) return <span className="text-xs text-gray-500">…</span>;

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-gray-600">
          {user.email} · {user.role}
        </span>
        <button
          onClick={logout}
          className="px-3 py-1.5 rounded bg-gray-100 hover:bg-gray-200"
        >
          Изход
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <Link
        href="/login"
        className="px-3 py-1.5 rounded bg-indigo-600 text-white"
      >
        Вход
      </Link>
      <Link
        href="/register"
        className="px-3 py-1.5 rounded border border-indigo-600 text-indigo-600 hover:bg-indigo-600 hover:text-white"
      >
        Регистрация
      </Link>
    </div>
  );
}
