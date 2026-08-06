import { clsx, type ClassValue } from "clsx";
import {
  addMonths,
  differenceInCalendarDays,
  format,
  isBefore,
  parseISO,
  startOfDay,
  startOfMonth,
  endOfMonth,
} from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | null | undefined) {
  if (amount == null || Number.isNaN(amount)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  try {
    return format(parseISO(value), "d MMM yyyy");
  } catch {
    return value;
  }
}

export function calculateWarrantyExpiry(
  purchaseDate: string | null | undefined,
  warrantyMonths: number | null | undefined,
) {
  if (!purchaseDate || !warrantyMonths) return null;
  return format(addMonths(parseISO(purchaseDate), warrantyMonths), "yyyy-MM-dd");
}

export function getWarrantyLabel(expiry: string | null | undefined) {
  if (!expiry) return { label: "Unknown", tone: "neutral" as const };
  const days = differenceInCalendarDays(parseISO(expiry), startOfDay(new Date()));
  if (days < 0) return { label: "Expired", tone: "danger" as const };
  if (days <= 30) return { label: "Expiring soon", tone: "warning" as const };
  return { label: "Active", tone: "success" as const };
}

export function getTaskUrgency(dueDate: string, status: string) {
  if (status === "completed" || status === "skipped") {
    return { label: "Completed", tone: "success" as const };
  }
  const days = differenceInCalendarDays(parseISO(dueDate), startOfDay(new Date()));
  if (days < 0) return { label: "Overdue", tone: "danger" as const };
  if (days === 0) return { label: "Due today", tone: "warning" as const };
  if (days <= 7) return { label: "Due soon", tone: "warning" as const };
  return { label: "Scheduled", tone: "info" as const };
}

export function isInCurrentMonth(dateValue: string) {
  const date = parseISO(dateValue);
  const now = new Date();
  return !isBefore(date, startOfMonth(now)) && !isBefore(endOfMonth(now), date);
}

export function greetingForNow(name?: string | null) {
  const hour = new Date().getHours();
  const part =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const display = name?.split(" ")[0] || "there";
  return `${part}, ${display}`;
}

export function statusToneClass(tone: "danger" | "warning" | "success" | "info" | "neutral") {
  switch (tone) {
    case "danger":
      return "bg-rose-100 text-rose-800 ring-rose-200";
    case "warning":
      return "bg-amber-100 text-amber-900 ring-amber-200";
    case "success":
      return "bg-emerald-100 text-emerald-800 ring-emerald-200";
    case "info":
      return "bg-sky-100 text-sky-800 ring-sky-200";
    default:
      return "bg-stone-100 text-stone-700 ring-stone-200";
  }
}
