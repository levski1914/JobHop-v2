// components/Empty.tsx
export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed p-8 text-center text-zinc-600">
      <div className="text-lg font-medium">{title}</div>
      {hint && <div className="mt-1 text-sm opacity-80">{hint}</div>}
    </div>
  );
}
