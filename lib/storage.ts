"use client"

export interface AppSettings {
  theme: "light" | "dark"
  lastInvoiceNumber: number
}

export interface UserProfile {
  id: string
  name: string
  createdAt: string
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  lastInvoiceNumber: 1000,
}

function isBrowser(): boolean {
  return typeof window !== "undefined"
}

// Multi-user: get current user prefix
function getCurrentUser(): string {
  if (!isBrowser()) return "default"
  return localStorage.getItem("_currentUser") || "default"
}

function getUserKey(key: string): string {
  const user = getCurrentUser()
  return user === "default" ? key : `${user}_${key}`
}

// User management
export function getUsers(): UserProfile[] {
  if (!isBrowser()) return []
  try {
    const raw = localStorage.getItem("_users")
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function createUser(name: string): UserProfile {
  const users = getUsers()
  const id = name.toLowerCase().replace(/[^a-z0-9]/g, "_") + "_" + Date.now().toString(36)
  const profile: UserProfile = { id, name, createdAt: new Date().toISOString() }
  users.push(profile)
  localStorage.setItem("_users", JSON.stringify(users))
  return profile
}

export function switchUser(userId: string): void {
  if (!isBrowser()) return
  localStorage.setItem("_currentUser", userId)
  window.location.reload()
}

export function getCurrentUserProfile(): UserProfile | null {
  const userId = getCurrentUser()
  if (userId === "default") return null
  const users = getUsers()
  return users.find((u) => u.id === userId) || null
}

export function deleteUser(userId: string): void {
  if (!isBrowser()) return
  const users = getUsers().filter((u) => u.id !== userId)
  localStorage.setItem("_users", JSON.stringify(users))
  // Clean user data
  const keysToRemove: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith(userId + "_")) {
      keysToRemove.push(key)
    }
  }
  keysToRemove.forEach((k) => localStorage.removeItem(k))
  if (getCurrentUser() === userId) {
    localStorage.setItem("_currentUser", "default")
  }
}

// Storage functions with user prefix
export function saveToStorage<T>(key: string, data: T): void {
  if (!isBrowser()) return
  try {
    localStorage.setItem(getUserKey(key), JSON.stringify(data))
  } catch (e) {
    console.error(`Error saving to localStorage key "${key}":`, e)
  }
}

export function getFromStorage<T>(key: string, fallback?: T): T | null {
  if (!isBrowser()) return fallback ?? null
  try {
    const item = localStorage.getItem(getUserKey(key))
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
    localStorage.removeItem(getUserKey(key))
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
