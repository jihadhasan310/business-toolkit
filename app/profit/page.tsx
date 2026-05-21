"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"

export default function ProfitPage() {
  const [revenue, setRevenue] = useState<number>(0)
  const [costs, setCosts] = useState<number>(0)

  const profit = revenue - costs
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0
  const isPositive = profit >= 0

  const revenueBar = revenue > 0 ? 100 : 0
  const costsBar = revenue > 0 ? Math.min((costs / revenue) * 100, 100) : 0

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold">Profit Calculator</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="revenue">Total Revenue ($)</Label>
            <Input
              id="revenue"
              type="number"
              min="0"
              step="0.01"
              value={revenue}
              onChange={(e) => setRevenue(Number(e.target.value))}
              placeholder="0.00"
            />
          </div>
          <div>
            <Label htmlFor="costs">Total Costs ($)</Label>
            <Input
              id="costs"
              type="number"
              min="0"
              step="0.01"
              value={costs}
              onChange={(e) => setCosts(Number(e.target.value))}
              placeholder="0.00"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Results</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase">Net Profit</p>
              <p className={`text-2xl font-bold ${isPositive ? "text-foreground" : "text-destructive"}`}>
                {formatCurrency(profit)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase">Profit Margin</p>
              <p className={`text-2xl font-bold ${isPositive ? "text-foreground" : "text-destructive"}`}>
                {margin.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Static bar comparison */}
          <div className="space-y-3 pt-4 border-t">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Revenue</span>
                <span>{formatCurrency(revenue)}</span>
              </div>
              <div className="h-6 bg-muted rounded overflow-hidden">
                <div
                  className="h-full bg-foreground rounded"
                  style={{ width: `${revenueBar}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Costs</span>
                <span>{formatCurrency(costs)}</span>
              </div>
              <div className="h-6 bg-muted rounded overflow-hidden">
                <div
                  className="h-full bg-muted-foreground rounded"
                  style={{ width: `${costsBar}%` }}
                />
              </div>
            </div>
          </div>

          {profit !== 0 && (
            <p className="text-sm text-muted-foreground pt-2">
              {isPositive
                ? `You're making ${formatCurrency(profit)} in profit with a ${margin.toFixed(1)}% margin.`
                : `You're losing ${formatCurrency(Math.abs(profit))}. Costs exceed revenue.`}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
