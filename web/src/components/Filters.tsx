type Props = {
  q: string;
  setQ: (v: string) => void;
  cat: string;
  setCat: (v: string) => void;
  min: string;
  setMin: (v: string) => void;
  max: string;
  setMax: (v: string) => void;
};
export default function Filters({
  q,
  setQ,
  cat,
  setCat,
  min,
  setMin,
  max,
  setMax,
}: Props) {
  return (
    <div className="rounded-xl border border-indigo-600 bg-white p-4 sticky top-4">
      <h4 className="font-semibold mb-3">Филтри</h4>
      <label className="block text-sm mb-2">
        Търси
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="mt-1 w-full border border-indigo-600 rounded px-2 py-1"
        />
      </label>
      <label className="block text-sm mb-2">
        Категория
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="mt-1 w-full border border-indigo-600 rounded px-2 py-1"
        >
          <option value="">Всички</option>
          <option value="service_25">🧰 Физическа / помощна</option>
          <option value="creative_40">💻 Креативна / дигитална</option>
          <option value="agri_60">🌾 Селскостопанска</option>
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-sm">
          Мин. лв
          <input
            value={min}
            onChange={(e) => setMin(e.target.value)}
            className="mt-1 w-full border border-indigo-600 rounded px-2 py-1"
          />
        </label>
        <label className="text-sm">
          Макс. лв
          <input
            value={max}
            onChange={(e) => setMax(e.target.value)}
            className="mt-1 w-full border border-indigo-600 rounded px-2 py-1"
          />
        </label>
      </div>
    </div>
  );
}
