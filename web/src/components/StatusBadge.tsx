// components/StatusBadge.tsx
export default function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    open: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    assigned: "bg-amber-50 text-amber-700 ring-amber-200",
    done: "bg-sky-50 text-sky-700 ring-sky-200",
    cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
    closed: "bg-zinc-50 text-zinc-700 ring-zinc-200",

    // applications
    applied: "bg-blue-50 text-blue-700 ring-blue-200",
    accepted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    contract_generated: "bg-violet-50 text-violet-700 ring-violet-200",
    completed: "bg-sky-50 text-sky-700 ring-sky-200",
    paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  };
  const cls = map[status] || "bg-zinc-50 text-zinc-700 ring-zinc-200";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ring-1 ${cls}`}
    >
      {status}
    </span>
  );
}
