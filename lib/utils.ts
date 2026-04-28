import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatR(r: number): string {
  const sign = r >= 0 ? "+" : ""
  return `${sign}${r.toFixed(2)}R`
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function todayISO(): string {
  return new Date().toISOString().split("T")[0]
}
