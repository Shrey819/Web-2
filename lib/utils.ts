import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "On Request";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function getPriceRange(mrps: (number | null)[]): {
  min: number | null;
  max: number | null;
} {
  const valid = mrps.filter((v): v is number => typeof v === "number" && v > 0);
  if (valid.length === 0) return { min: null, max: null };
  return {
    min: Math.min(...valid),
    max: Math.max(...valid),
  };
}
