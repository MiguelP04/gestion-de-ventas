import { CURRENCY, LOCALE } from "./constants";

/**
 * Formatea centavos como moneda venezolana en USD: $1.234,56
 */
export function formatMoney(cents: number): string {
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: CURRENCY,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

/** Formato sin símbolo de moneda: 1.234,56 */
export function formatMoneyPlain(cents: number): string {
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

/**
 * Convierte un monto escrito por una persona a centavos.
 * Acepta "1.234,56", "1234.56", "1,234.56", "$ 10,50", etc.
 */
export function parseMoneyToCents(input: string): number | null {
  const raw = input.trim();
  if (!raw) return null;

  let cleaned = raw.replace(/[^\d.,-]/g, "");
  if (!cleaned || cleaned === "-" || cleaned === "." || cleaned === ",") return null;
  if (cleaned.startsWith("-")) return null;

  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");
  let normalized = cleaned;

  if (lastComma !== -1 && lastDot !== -1) {
    if (lastComma > lastDot) {
      normalized = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = cleaned.replace(/,/g, "");
    }
  } else if (lastComma !== -1 || lastDot !== -1) {
    const sep = lastComma !== -1 ? "," : ".";
    const parts = cleaned.split(sep);
    const decimals = parts[parts.length - 1]?.length ?? 0;
    const integerPart = parts.slice(0, -1).join("");
    const looksLikeThousands = decimals === 3 && integerPart !== "0" && integerPart.length > 0;

    if (looksLikeThousands) {
      normalized = cleaned.split(sep).join("");
    } else {
      normalized = cleaned.replace(sep, ".");
    }
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) return null;
  return Math.round(value * 100);
}

export function formatCentsForInput(cents: number): string {
  return formatMoneyPlain(cents);
}
