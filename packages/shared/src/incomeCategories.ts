export type IncomeCategory = "service_25" | "creative_40" | "agri_60";

export const INCOME_CATEGORIES: Record<
  IncomeCategory,
  {
    title: string; // за UI
    npr: number; // за калкулатора
    examples: string[];
  }
> = {
  service_25: {
    title: "🧰 Физическа / помощна работа",
    npr: 0.25,
    examples: ["касиер", "куриер", "складов помощник", "продавач", "чистач"],
  },
  creative_40: {
    title: "💻 Креативна / дигитална работа",
    npr: 0.4,
    examples: ["дизайнер", "програмист", "копирайтър", "монтажист", "архитект"],
  },
  agri_60: {
    title: "🌾 Селскостопанска работа",
    npr: 0.6,
    examples: ["бране", "работа на поле", "оранжерия", "животновъдство"],
  },
};

// utility:
export function nprFromCategory(cat: IncomeCategory) {
  return INCOME_CATEGORIES[cat].npr;
}
