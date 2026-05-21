"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import PDFExporter from "@/components/PDFExporter"
import { getFromStorage, saveToStorage } from "@/lib/storage"
import { formatCurrency, formatDate, generateId } from "@/lib/utils"
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react"
import { startOfWeek, startOfMonth, isAfter } from "date-fns"

const CATEGORIES = ["Food", "Transport", "Utilities", "Salary", "Rent", "Marketing", "Other"] as const
type Category = (typeof CATEGORIES)[number]

interface Expense {
  id: string
  date: string
  category: Category
  description: string
  amount: number
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showForm, setShowForm] = useState(false)
  const [filterCategory, setFilterCategory] = useState<string>("All")
  const [newExpense, setNewExpense] = useState({
    date: new Date().toISOString().split("T")[0],
    category: "Other" as Category,
    description: "",
    amount: 0,
  })

  useEffect(() => {
    const saved = getFromStorage<Expense[]>("expenses", [])
    if (saved) setExpenses(saved)
  }, [])

  function save(updated: Expense[]) {
    setExpenses(updated)
    saveToStorage("expenses", updated)
  }

  function addExpense() {
    if (!newExpense.description || newExpense.amount <= 0) {
      alert("Please fill in description and amount.")
      return
    }
    const expense: Expense = { ...newExpense, id: generateId() }
    save([expense, ...expenses])
    setNewExpense({
      date: new Date().toISOString().split("T")[0],
      category: "Other",
      description: "",
      amount: 0,
    })
    setShowForm(false)
  }

  function deleteExpense(id: string) {
    save(expenses.filter((e) => e.id !== id))
  }

  const filtered = useMemo(() => {
    let list = [...expenses]
    if (filterCategory !== "All") {
      list = list.filter((e) => e.category === filterCategory)
    }
    list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    return list
  }, [expenses, filterCategory])

  const totalAll = expenses.reduce((s, e) => s + e.amount, 0)
  const thisMonth = expenses
    .filter((e) => isAfter(new Date(e.date), startOfMonth(new Date())))
    .reduce((s, e) => s + e.amount, 0)
  const thisWeek = expenses
    .filter((e) => isAfter(new Date(e.date), startOfWeek(new Date())))
    .reduce((s, e) => s + e.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Expense Tracker</h1>
        <div className="flex gap-2">
          <PDFExporter elementId="expenses-table" filename="expenses-report" />
          <Button onClick={() => setShowForm(!showForm)} className="gap-1">
            {showForm ? <ChevronUp className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? "Close" : "Add"}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground uppercase">Total Expenses</p>
            <p className="text-2xl font-bold">{formatCurrency(totalAll)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground uppercase">This Month</p>
            <p className="text-2xl font-bold">{formatCurrency(thisMonth)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground uppercase">This Week</p>
            <p className="text-2xl font-bold">{formatCurrency(thisWeek)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Add Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">New Expense</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={newExpense.date}
                  onChange={(e) => setNewExpense((p) => ({ ...p, date: e.target.value }))}
                />
              </div>
              <div>
                <Label>Category</Label>
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  value={newExpense.category}
                  onChange={(e) => setNewExpense((p) => ({ ...p, category: e.target.value as Category }))}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Description</Label>
                <Input
                  value={newExpense.description}
                  onChange={(e) => setNewExpense((p) => ({ ...p, description: e.target.value }))}
                  placeholder="What was it for?"
                />
              </div>
              <div>
                <Label>Amount</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense((p) => ({ ...p, amount: Number(e.target.value) }))}
                />
              </div>
              <Button onClick={addExpense}>Add</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Label className="text-sm">Filter:</Label>
        <select
          className="flex h-8 rounded-md border border-input bg-transparent px-2 py-1 text-sm"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div id="expenses-table">
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              No expenses yet. Click &quot;Add&quot; to track your first expense.
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-semibold">Date</th>
                      <th className="text-left p-3 font-semibold">Category</th>
                      <th className="text-left p-3 font-semibold">Description</th>
                      <th className="text-right p-3 font-semibold">Amount</th>
                      <th className="p-3 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((expense) => (
                      <tr key={expense.id} className="border-b last:border-0">
                        <td className="p-3">{formatDate(expense.date)}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 bg-muted rounded text-xs font-medium">
                            {expense.category}
                          </span>
                        </td>
                        <td className="p-3">{expense.description}</td>
                        <td className="p-3 text-right font-medium">{formatCurrency(expense.amount)}</td>
                        <td className="p-3">
                          <Button variant="ghost" size="icon" onClick={() => deleteExpense(expense.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
