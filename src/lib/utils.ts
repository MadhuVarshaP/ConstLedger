import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatAddress(address: string, length = 4): string {
  if (!address) return ""
  if (address.length <= length * 2 + 2) return address
  return `${address.slice(0, length + 2)}…${address.slice(-length)}`
}
