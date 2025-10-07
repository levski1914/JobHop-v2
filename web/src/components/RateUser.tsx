// web/components/RateUser.tsx
"use client";
import { useState } from "react";
import { api } from "@/lib/api";

export default function RateUser({
  toUserId,
  jobId,
}: {
  toUserId: string;
  jobId: string;
}) {
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState("");
  const [ok, setOk] = useState(false);

  async function send() {
    try {
      await api.post("/ratings", { toUserId, jobId, stars, comment });
      setOk(true);
    } catch (e: any) {
      alert(e?.response?.data?.message || "Rating error");
    }
  }

  if (ok) return <div>Благодарим за оценката!</div>;
  return (
    <div className="flex gap-2 items-center">
      <select value={stars} onChange={(e) => setStars(Number(e.target.value))}>
        {[1, 2, 3, 4, 5].map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <input
        className="input"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Коментар (по избор)"
      />
      <button className="btn btn-primary" onClick={send}>
        Оцени
      </button>
    </div>
  );
}
