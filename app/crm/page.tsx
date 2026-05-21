"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { getFromStorage, saveToStorage } from "@/lib/storage"
import { generateId, formatDate } from "@/lib/utils"
import { Plus, Trash2, Pencil, Search, Download } from "lucide-react"

interface Contact {
  id: string
  name: string
  email: string
  phone: string
  company: string
  notes: string
  createdAt: string
}

const emptyContact = {
  name: "",
  email: "",
  phone: "",
  company: "",
  notes: "",
}

export default function CRMPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyContact)

  useEffect(() => {
    const saved = getFromStorage<Contact[]>("contacts", [])
    if (saved) setContacts(saved)
  }, [])

  function save(updated: Contact[]) {
    setContacts(updated)
    saveToStorage("contacts", updated)
  }

  function openAdd() {
    setForm(emptyContact)
    setEditingId(null)
    setDialogOpen(true)
  }

  function openEdit(contact: Contact) {
    setForm({
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      company: contact.company,
      notes: contact.notes,
    })
    setEditingId(contact.id)
    setDialogOpen(true)
  }

  function handleSave() {
    if (!form.name.trim()) {
      alert("Name is required.")
      return
    }

    if (editingId) {
      save(
        contacts.map((c) =>
          c.id === editingId ? { ...c, ...form } : c
        )
      )
    } else {
      const newContact: Contact = {
        ...form,
        id: generateId(),
        createdAt: new Date().toISOString(),
      }
      save([newContact, ...contacts])
    }
    setDialogOpen(false)
    setForm(emptyContact)
    setEditingId(null)
  }

  function deleteContact(id: string) {
    if (confirm("Delete this contact?")) {
      save(contacts.filter((c) => c.id !== id))
    }
  }

  function exportCSV() {
    if (contacts.length === 0) {
      alert("No contacts to export.")
      return
    }
    const headers = ["Name", "Email", "Phone", "Company", "Notes", "Created"]
    const rows = contacts.map((c) => [
      c.name,
      c.email,
      c.phone,
      c.company,
      c.notes.replace(/\n/g, " "),
      c.createdAt,
    ])
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "contacts.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  const filtered = useMemo(() => {
    if (!search.trim()) return contacts
    const q = search.toLowerCase()
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.phone.includes(q)
    )
  }, [contacts, search])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Simple CRM</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCSV} className="gap-1">
            <Download className="h-4 w-4" /> CSV
          </Button>
          <Button onClick={openAdd} className="gap-1">
            <Plus className="h-4 w-4" /> Add Contact
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search contacts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            {contacts.length === 0
              ? 'No contacts yet. Click "Add Contact" to get started.'
              : "No contacts match your search."}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-semibold">Name</th>
                    <th className="text-left p-3 font-semibold hidden md:table-cell">Email</th>
                    <th className="text-left p-3 font-semibold hidden md:table-cell">Phone</th>
                    <th className="text-left p-3 font-semibold hidden lg:table-cell">Company</th>
                    <th className="text-left p-3 font-semibold hidden lg:table-cell">Added</th>
                    <th className="p-3 w-20"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((contact) => (
                    <tr key={contact.id} className="border-b last:border-0">
                      <td className="p-3 font-medium">{contact.name}</td>
                      <td className="p-3 hidden md:table-cell text-muted-foreground">
                        {contact.email}
                      </td>
                      <td className="p-3 hidden md:table-cell text-muted-foreground">
                        {contact.phone}
                      </td>
                      <td className="p-3 hidden lg:table-cell text-muted-foreground">
                        {contact.company}
                      </td>
                      <td className="p-3 hidden lg:table-cell text-muted-foreground">
                        {formatDate(contact.createdAt)}
                      </td>
                      <td className="p-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(contact)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => deleteContact(contact.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Contact" : "Add Contact"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Full name"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="email@example.com"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+1 234 567 890"
              />
            </div>
            <div>
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                value={form.company}
                onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                placeholder="Company name"
              />
            </div>
            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Any notes..."
                rows={3}
              />
            </div>
            <Button onClick={handleSave} className="w-full">
              {editingId ? "Update Contact" : "Add Contact"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
