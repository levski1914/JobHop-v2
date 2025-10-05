import { IncomeCategory, nprFromCategory } from "./incomeCategories";
export type IncomeType = "service_25_npr" | "authors_40_npr" | "agri_60_npr";

function nprFromAny(input: IncomeType | IncomeCategory = "service_25") {
  if (input === "service_25_npr" || input === "service_25") return 0.25;
  if (input === "authors_40_npr" || input === "creative_40") return 0.4;
  if (input === "agri_60_npr" || input === "agri_60") return 0.6;
  return 0.25;
}
export interface ProfileFlags {
  isStudentFullTime?: boolean;
  insuredElsewhere?: boolean;
  age?: number;
}

export function calcNet(
  gross: number,
  income: IncomeType | IncomeCategory = "service_25",
  flags: ProfileFlags = {}
) {
  const npr = nprFromAny(income);
  const taxableBase = Math.max(0, gross * (1 - npr));
  const pit = round2(taxableBase * 0.1);
  const needsSocial = !(flags.isStudentFullTime || flags.insuredElsewhere);
  const social = needsSocial ? round2(gross * 0.1378) : 0;
  const net = round2(gross - pit - social);
  return { net, pit, social, npr };
}
function round2(n: number) {
  return Math.round(n * 100) / 100;
}
