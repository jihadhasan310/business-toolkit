"use client"

export interface AppSettings {
  theme: "light" | "dark"
  lastInvoiceNumber: number
}

export interface StorageSchema {
  invoices: unknown[]
  expenses: unknown[]
  contacts: unknown[]
  settings: AppSettings
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  lastInvoiceNumber: 1000,
}

function isBrowser(): boolean {
  return typeof window !== "undefined"
}

export function saveToStorage<T>(key: string, data: T): void {
  if (!isBrowser()) return
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (e) {
    console.error(`Error saving to localStorage key "${key}":`, e)
  }
}

export function getFromStorage<T>(key: string, fallback?: T): T | null {
  if (!isBrowser()) return fallback ?? null
  try {
    const item = localStorage.getItem(key)
    if (item === null) return fallback ?? null
    return JSON.parse(item) as T
  } catch (e) {
    console.error(`Error reading from localStorage key "${key}":`, e)
    return fallback ?? null
  }
}

export function deleteFromStorage(key: string): void {
  if (!isBrowser()) return
  try {
    localStorage.removeItem(key)
  } catch (e) {
    console.error(`Error deleting from localStorage key "${key}":`, e)
  }
}

export function getSettings(): AppSettings {
  return getFromStorage<AppSettings>("settings", DEFAULT_SETTINGS) ?? DEFAULT_SETTINGS
}

export function saveSettings(settings: Partial<AppSettings>): void {
  const current = getSettings()
  saveToStorage("settings", { ...current, ...settings })
}

export function getNextInvoiceNumber(): number {
  const settings = getSettings()
  const next = settings.lastInvoiceNumber + 1
  saveSettings({ lastInvoiceNumber: next })
  return next
}
