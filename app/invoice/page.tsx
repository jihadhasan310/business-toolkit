"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import PDFExporter from "@/components/PDFExporter"
import { getFromStorage, saveToStorage, getNextInvoiceNumber } from "@/lib/storage"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Plus, Trash2, ImagePlus } from "lucide-react"

interface LineItem {
  description: string
  quantity: number
  rate: number
}

interface InvoiceData {
  businessName: string
  businessAddress: string
  businessEmail: string
  businessPhone: string
  businessLogo: string
  clientName: string
  clientAddress: string
  invoiceNumber: string
  invoiceDate: string
  dueDate: string
  taxRate: number
  notes: string
  items: LineItem[]
}

const emptyInvoice: InvoiceData = {
  businessName: "",
  businessAddress: "",
  businessEmail: "",
  businessPhone: "",
  businessLogo: "",
  clientName: "",
  clientAddress: "",
  invoiceNumber: "",
  invoiceDate: new Date().toISOString().split("T")[0],
  dueDate: "",
  taxRate: 0,
  notes: "",
  items: [{ description: "", quantity: 1, rate: 0 }],
}

export default function InvoicePage() {
  const [invoice, setInvoice] = useState<InvoiceData>(emptyInvoice)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const saved = getFromStorage<InvoiceData>("currentInvoice")
    if (saved) {
      setInvoice(saved)
    } else {
      setInvoice((prev) => ({
        ...prev,
        invoiceNumber: `INV-${getNextInvoiceNumber()}`,
      }))
    }
    setLoaded(true)
  }, [])

  // Auto-save on every change
  const autoSave = useCallback((data: InvoiceData) => {
    saveToStorage("currentInvoice", data)
  }, [])

  useEffect(() => {
    if (loaded) {
      autoSave(invoice)
    }
  }, [invoice, loaded, autoSave])

  function updateField(field: keyof InvoiceData, value: string | number) {
    setInvoice((prev) => ({ ...prev, [field]: value }))
  }

  function updateItem(index: number, field: keyof LineItem, value: string | number) {
    setInvoice((prev) => {
      const items = [...prev.items]
      items[index] = { ...items[index], [field]: value }
      return { ...prev, items }
    })
  }

  function addItem() {
    setInvoice((prev) => ({
      ...prev,
      items: [...prev.items, { description: "", quantity: 1, rate: 0 }],
    }))
  }

  function removeItem(index: number) {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }))
  }

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 500000) {
      alert("Logo must be under 500KB")
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => {
      const result = ev.target?.result as string
      setInvoice((prev) => ({ ...prev, businessLogo: result }))
    }
    reader.readAsDataURL(file)
  }

  function removeLogo() {
    setInvoice((prev) => ({ ...prev, businessLogo: "" }))
  }

  function saveDraft() {
    saveToStorage("currentInvoice", invoice)
    const invoices = getFromStorage<InvoiceData[]>("invoices", []) ?? []
    const exists = invoices.findIndex((i) => i.invoiceNumber === invoice.invoiceNumber)
    if (exists >= 0) {
      invoices[exists] = invoice
    } else {
      invoices.push(invoice)
    }
    saveToStorage("invoices", invoices)
    alert("Invoice saved!")
  }

  function clearForm() {
    const newInvoice = {
      ...emptyInvoice,
      invoiceNumber: `INV-${getNextInvoiceNumber()}`,
    }
    setInvoice(newInvoice)
    saveToStorage("currentInvoice", newInvoice)
  }

  const subtotal = invoice.items.reduce((sum, item) => sum + item.quantity * item.rate, 0)
  const taxAmount = subtotal * (invoice.taxRate / 100)
  const total = subtotal + taxAmount

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold">Invoice Generator</h1>
        <div className="flex gap-2">
          <PDFExporter elementId="invoice-preview" filename={invoice.invoiceNumber || "invoice"} />
          <Button onClick={saveDraft}>Save Draft</Button>
          <Button variant="outline" onClick={clearForm}>
            Clear
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Your Business</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Logo upload */}
              <div>
                <Label>Logo (optional)</Label>
                <div className="flex items-center gap-3 mt-1">
                  {invoice.businessLogo ? (
                    <div className="flex items-center gap-2">
                      <img
                        src={invoice.businessLogo}
                        alt="Logo"
                        className="h-10 w-10 object-contain border rounded"
                      />
                      <Button variant="ghost" size="sm" onClick={removeLogo}>
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <label className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground border rounded px-3 py-2 hover:bg-muted">
                      <ImagePlus className="h-4 w-4" />
                      Upload Logo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleLogoUpload}
                      />
                    </label>
                  )}
                </div>
              </div>
              <div>
                <Label htmlFor="businessName">Business Name</Label>
                <Input
                  id="businessName"
                  value={invoice.businessName}
                  onChange={(e) => updateField("businessName", e.target.value)}
                  placeholder="Your Company Name"
                />
              </div>
              <div>
                <Label htmlFor="businessAddress">Address</Label>
                <Input
                  id="businessAddress"
                  value={invoice.businessAddress}
                  onChange={(e) => updateField("businessAddress", e.target.value)}
                  placeholder="123 Main St, City"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="businessEmail">Email</Label>
                  <Input
                    id="businessEmail"
                    type="email"
                    value={invoice.businessEmail}
                    onChange={(e) => updateField("businessEmail", e.target.value)}
                    placeholder="email@company.com"
                  />
                </div>
                <div>
                  <Label htmlFor="businessPhone">Phone</Label>
                  <Input
                    id="businessPhone"
                    value={invoice.businessPhone}
                    onChange={(e) => updateField("businessPhone", e.target.value)}
                    placeholder="+1 234 567 890"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Client</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="clientName">Client Name</Label>
                <Input
                  id="clientName"
                  value={invoice.clientName}
                  onChange={(e) => updateField("clientName", e.target.value)}
                  placeholder="Client or Company Name"
                />
              </div>
              <div>
                <Label htmlFor="clientAddress">Client Address</Label>
                <Input
                  id="clientAddress"
                  value={invoice.clientAddress}
                  onChange={(e) => updateField("clientAddress", e.target.value)}
                  placeholder="Client Address"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Invoice Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label htmlFor="invoiceNumber">Invoice #</Label>
                  <Input
                    id="invoiceNumber"
                    value={invoice.invoiceNumber}
                    onChange={(e) => updateField("invoiceNumber", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="invoiceDate">Date</Label>
                  <Input
                    id="invoiceDate"
                    type="date"
                    value={invoice.invoiceDate}
                    onChange={(e) => updateField("invoiceDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={invoice.dueDate}
                    onChange={(e) => updateField("dueDate", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Line Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {invoice.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-5">
                    {index === 0 && <Label>Description</Label>}
                    <Input
                      value={item.description}
                      onChange={(e) => updateItem(index, "description", e.target.value)}
                      placeholder="Item description"
                    />
                  </div>
                  <div className="col-span-2">
                    {index === 0 && <Label>Qty</Label>}
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                    />
                  </div>
                  <div className="col-span-2">
                    {index === 0 && <Label>Rate</Label>}
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.rate}
                      onChange={(e) => updateItem(index, "rate", Number(e.target.value))}
                    />
                  </div>
                  <div className="col-span-2 text-right text-sm font-medium pt-2">
                    {formatCurrency(item.quantity * item.rate)}
                  </div>
                  <div className="col-span-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(index)}
                      disabled={invoice.items.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addItem} className="gap-1">
                <Plus className="h-3 w-3" /> Add Item
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="taxRate">Tax Rate (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    min="0"
                    step="0.1"
                    value={invoice.taxRate}
                    onChange={(e) => updateField("taxRate", Number(e.target.value))}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={invoice.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  placeholder="Payment terms, thank you note, etc."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview */}
        <div>
          <Card>
            <CardContent className="p-0">
              <div id="invoice-preview" className="p-8 bg-white text-black space-y-6 text-sm">
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div className="flex items-start gap-3">
                    {invoice.businessLogo && (
                      <img
                        src={invoice.businessLogo}
                        alt="Logo"
                        className="h-12 w-12 object-contain"
                      />
                    )}
                    <div>
                      <h2 className="text-xl font-bold">{invoice.businessName || "Your Business"}</h2>
                      <p className="text-gray-600">{invoice.businessAddress}</p>
                      <p className="text-gray-600">{invoice.businessEmail}</p>
                      <p className="text-gray-600">{invoice.businessPhone}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <h3 className="text-2xl font-bold">INVOICE</h3>
                    <p className="font-medium">{invoice.invoiceNumber}</p>
                  </div>
                </div>

                {/* Dates & Client */}
                <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-200 py-4">
                  <div>
                    <p className="font-semibold text-gray-500 text-xs uppercase">Bill To</p>
                    <p className="font-medium">{invoice.clientName || "Client Name"}</p>
                    <p className="text-gray-600">{invoice.clientAddress}</p>
                  </div>
                  <div className="text-right">
                    <p>
                      <span className="text-gray-500">Date: </span>
                      {invoice.invoiceDate ? formatDate(invoice.invoiceDate) : "—"}
                    </p>
                    <p>
                      <span className="text-gray-500">Due: </span>
                      {invoice.dueDate ? formatDate(invoice.dueDate) : "—"}
                    </p>
                  </div>
                </div>

                {/* Items Table */}
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-300">
                      <th className="py-2 font-semibold">Description</th>
                      <th className="py-2 font-semibold text-center">Qty</th>
                      <th className="py-2 font-semibold text-right">Rate</th>
                      <th className="py-2 font-semibold text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.items.map((item, i) => (
                      <tr key={i} className="border-b border-gray-100">
                        <td className="py-2">{item.description || "—"}</td>
                        <td className="py-2 text-center">{item.quantity}</td>
                        <td className="py-2 text-right">{formatCurrency(item.rate)}</td>
                        <td className="py-2 text-right">{formatCurrency(item.quantity * item.rate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Totals */}
                <div className="flex justify-end">
                  <div className="w-64 space-y-1">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{formatCurrency(subtotal)}</span>
                    </div>
                    {invoice.taxRate > 0 && (
                      <div className="flex justify-between">
                        <span>Tax ({invoice.taxRate}%)</span>
                        <span>{formatCurrency(taxAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-base border-t border-gray-300 pt-1">
                      <span>Total</span>
                      <span>{formatCurrency(total)}</span>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {invoice.notes && (
                  <div className="border-t border-gray-200 pt-4">
                    <p className="text-xs text-gray-500 uppercase font-semibold">Notes</p>
                    <p className="text-gray-700 whitespace-pre-wrap">{invoice.notes}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
