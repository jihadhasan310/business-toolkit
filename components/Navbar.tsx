"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { Menu, X, Moon, Sun, ExternalLink, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  getSettings,
  saveSettings,
  getUsers,
  createUser,
  switchUser,
  getCurrentUserProfile,
  type UserProfile,
} from "@/lib/storage"

const navLinks = [
  { href: "/invoice", label: "Invoice" },
  { href: "/receipt", label: "Receipt" },
  { href: "/expenses", label: "Expenses" },
  { href: "/profit", label: "Profit" },
  { href: "/breakeven", label: "Break-even" },
  { href: "/crm", label: "CRM" },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dark, setDark] = useState(false)
  const [showUsers, setShowUsers] = useState(false)
  const [users, setUsers] = useState<UserProfile[]>([])
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null)
  const [newUserName, setNewUserName] = useState("")

  useEffect(() => {
    const settings = getSettings()
    const isDark = settings.theme === "dark"
    setDark(isDark)
    if (isDark) {
      document.documentElement.classList.add("dark")
    }
    setUsers(getUsers())
    setCurrentUser(getCurrentUserProfile())
  }, [])

  function toggleTheme() {
    const next = !dark
    setDark(next)
    if (next) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
    saveSettings({ theme: next ? "dark" : "light" })
  }

  function handleCreateUser() {
    if (!newUserName.trim()) return
    const profile = createUser(newUserName.trim())
    setNewUserName("")
    switchUser(profile.id)
  }

  function handleSwitchUser(userId: string) {
    switchUser(userId)
  }

  function handleSwitchDefault() {
    switchUser("default")
    localStorage.setItem("_currentUser", "default")
    window.location.reload()
  }

  return (
    <nav className="border-b border-border bg-background sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg tracking-tight">
          📦 Business Toolkit
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground rounded"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* User switcher */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowUsers(!showUsers)}
              className="gap-1 text-xs"
            >
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">
                {currentUser ? currentUser.name : "Default"}
              </span>
            </Button>
            {showUsers && (
              <div className="absolute right-0 top-full mt-1 w-56 bg-background border rounded-md shadow-lg z-50 p-2 space-y-1">
                <p className="text-xs font-semibold text-muted-foreground px-2 py-1">Switch User</p>
                <button
                  onClick={handleSwitchDefault}
                  className={`w-full text-left px-2 py-1.5 text-sm rounded hover:bg-muted ${!currentUser ? "font-bold" : ""}`}
                >
                  Default
                </button>
                {users.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => handleSwitchUser(u.id)}
                    className={`w-full text-left px-2 py-1.5 text-sm rounded hover:bg-muted ${currentUser?.id === u.id ? "font-bold" : ""}`}
                  >
                    {u.name}
                  </button>
                ))}
                <div className="border-t pt-1 mt-1">
                  <div className="flex gap-1">
                    <input
                      type="text"
                      placeholder="New user name"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleCreateUser()}
                      className="flex-1 px-2 py-1 text-xs border rounded bg-transparent"
                    />
                    <Button size="sm" variant="outline" onClick={handleCreateUser} className="text-xs px-2 h-7">
                      Add
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <a
            href="https://github.com/jihadhasan310/business-toolkit"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex"
          >
            <Button variant="ghost" size="icon" aria-label="GitHub">
              <ExternalLink className="h-4 w-4" />
            </Button>
          </a>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border px-4 py-3 space-y-1 bg-background">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}
