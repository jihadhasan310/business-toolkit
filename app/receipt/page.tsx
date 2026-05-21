"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import PDFExporter from "@/components/PDFExporter"
import { formatCurrency, formatDate } from "@/lib/utils"

interface ReceiptData {
  businessName: string
  receiptNumber: string
  date: string
  paidBy: string
  amount: number
  paymentMethod: string
  description: string
}

const emptyReceipt: ReceiptData = {
  businessName: "",
  receiptNumber: `REC-${Date.now().toString().slice(-6)}`,
  date: new Date().toISOString().split("T")[0],
  paidBy: "",
  amount: 0,
  paymentMethod: "Cash",
  description: "",
}

export default function ReceiptPage() {
  const [receipt, setReceipt] = useState<ReceiptData>(emptyReceipt)

  function updateField(field: keyof ReceiptData, value: string | number) {
    setReceipt((prev) => ({ ...prev, [field]: value }))
  }

  function clearForm() {
    setReceipt({
      ...emptyReceipt,
      receiptNumber: `REC-${Date.now().toString().slice(-6)}`,
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Receipt Maker</h1>
        <div className="flex gap-2">
          <PDFExporter elementId="receipt-preview" filename={receipt.receiptNumber || "receipt"} />
          <Button variant="outline" onClick={clearForm}>
            Clear
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Receipt Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label htmlFor="businessName">Business Name</Label>
              <Input
                id="businessName"
                value={receipt.businessName}
                onChange={(e) => updateField("businessName", e.target.value)}
                placeholder="Your Business Name"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="receiptNumber">Receipt #</Label>
                <Input
                  id="receiptNumber"
                  value={receipt.receiptNumber}
                  onChange={(e) => updateField("receiptNumber", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={receipt.date}
                  onChange={(e) => updateField("date", e.target.value)}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="paidBy">Paid By</Label>
              <Input
                id="paidBy"
                value={receipt.paidBy}
                onChange={(e) => updateField("paidBy", e.target.value)}
                placeholder="Customer Name"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={receipt.amount}
                  onChange={(e) => updateField("amount", Number(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <select
                  id="paymentMethod"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  value={receipt.paymentMethod}
                  onChange={(e) => updateField("paymentMethod", e.target.value)}
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Check">Check</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={receipt.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Payment for..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card>
          <CardContent className="p-0">
            <div
              id="receipt-preview"
              className="p-8 bg-white text-black font-mono text-sm max-w-sm mx-auto space-y-4"
            >
              <div className="text-center border-b-2 border-dashed border-gray-300 pb-4">
                <h2 className="text-lg font-bold uppercase tracking-wider">
                  {receipt.businessName || "Business Name"}
                </h2>
                <p className="text-xs text-gray-500 mt-1">RECEIPT</p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>Receipt #:</span>
                  <span className="font-medium">{receipt.receiptNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Date:</span>
                  <span>{receipt.date ? formatDate(receipt.date) : "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Paid By:</span>
                  <span>{receipt.paidBy || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Method:</span>
                  <span>{receipt.paymentMethod}</span>
                </div>
              </div>

              <div className="border-t-2 border-dashed border-gray-300 pt-3">
                {receipt.description && (
                  <p className="text-xs text-gray-600 mb-2">{receipt.description}</p>
                )}
                <div className="flex justify-between text-base font-bold">
                  <span>TOTAL</span>
                  <span>{formatCurrency(receipt.amount)}</span>
                </div>
              </div>

              <div className="border-t-2 border-dashed border-gray-300 pt-3 text-center">
                <p className="text-xs text-gray-400">Thank you for your payment</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
