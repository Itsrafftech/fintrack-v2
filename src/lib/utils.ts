import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount)

/** Compact IDR for chart axes, e.g. 8_000_000 -> "8jt", 500_000 -> "500rb" */
export const formatCompactCurrency = (amount: number) => {
  const abs = Math.abs(amount)
  if (abs >= 1_000_000_000) return `${(amount / 1_000_000_000).toFixed(abs % 1_000_000_000 === 0 ? 0 : 1)}M`
  if (abs >= 1_000_000) return `${(amount / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1)}jt`
  if (abs >= 1_000) return `${(amount / 1_000).toFixed(abs % 1_000 === 0 ? 0 : 1)}rb`
  return `${amount}`
}

export const formatDate = (date: Date | string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date))

/** yyyy-MM-dd, for <input type="date"> defaults */
export const toDateInputValue = (date: Date | string = new Date()) => {
  const d = new Date(date)
  const tzOffset = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 10)
}

/** Parses a "YYYY-MM" string into an inclusive [start, end) Date range. */
export const getMonthRange = (month: string) => {
  const [year, mon] = month.split("-").map(Number)
  const start = new Date(Date.UTC(year, mon - 1, 1))
  const end = new Date(Date.UTC(year, mon, 1))
  return { start, end }
}

export const currentMonthString = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
}
