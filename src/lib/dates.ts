import { TIME_ZONE } from "./constants";

const pad = (value: number) => String(value).padStart(2, "0");

function dateFromParts(year: number, month: number, day: number): Date | null {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

/** Fecha de hoy en Caracas, guardada como fecha UTC a medianoche. */
export function todayDateOnly(now = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return new Date(Date.UTC(get("year"), get("month") - 1, get("day")));
}

export function parseDateInput(input: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (!match) return null;
  return dateFromParts(Number(match[1]), Number(match[2]), Number(match[3]));
}

export function parseFlexibleDate(input: string): Date | null {
  const value = input.trim();
  if (!value) return null;

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if (iso) return dateFromParts(Number(iso[1]), Number(iso[2]), Number(iso[3]));

  const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(value);
  if (dmy) return dateFromParts(Number(dmy[3]), Number(dmy[2]), Number(dmy[1]));

  return null;
}

export function formatDateInput(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** dd/mm/aaaa */
export function formatDateDisplay(date: Date): string {
  return new Intl.DateTimeFormat("es-VE", {
    timeZone: "UTC",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

/** 12 de diciembre de 2026 */
export function formatDateLong(date: Date): string {
  return new Intl.DateTimeFormat("es-VE", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Fecha y hora en Caracas para timestamps. */
export function formatTimestamp(date: Date): string {
  return new Intl.DateTimeFormat("es-VE", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

/** Clave de mes actual: YYYY-MM */
export function currentMonthKey(now = new Date()): string {
  const date = todayDateOnly(now);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}

export function parseMonthKey(value: string | undefined): string {
  if (value && /^\d{4}-\d{2}$/.test(value)) {
    const [year, month] = value.split("-").map(Number);
    if (month >= 1 && month <= 12 && year >= 2000 && year <= 2100) return value;
  }
  return currentMonthKey();
}

export function monthRange(monthKey: string): { start: Date; end: Date; label: string } {
  const [year, month] = monthKey.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  const label = new Intl.DateTimeFormat("es-VE", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(start);
  return { start, end, label: label.charAt(0).toUpperCase() + label.slice(1) };
}

export function addMonths(monthKey: string, delta: number): string {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}

export function monthInputValue(monthKey: string): string {
  return monthKey;
}
