"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"

export default function BreakevenPage() {
  const [fixedCosts, setFixedCosts] = useState<number>(0)
  const [pricePerUnit, setPricePerUnit] = useState<number>(0)
  const [variableCostPerUnit, setVariableCostPerUnit] = useState<number>(0)

  const contribution = pricePerUnit - variableCostPerUnit
  const canCalculate = contribution > 0 && fixedCosts > 0
  const breakEvenUnits = canCalculate ? Math.ceil(fixedCosts / contribution) : 0
  const breakEvenRevenue = breakEvenUnits * pricePerUnit

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold">Break-Even Calculator</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="fixedCosts">Fixed Costs ($)</Label>
            <Input
              id="fixedCosts"
              type="number"
              min="0"
              step="0.01"
              value={fixedCosts}
              onChange={(e) => setFixedCosts(Number(e.target.value))}
              placeholder="Rent, salaries, insurance..."
            />
            <p className="text-xs text-muted-foreground mt-1">
              Total fixed costs that don&apos;t change with production volume.
            </p>
          </div>
          <div>
            <Label htmlFor="pricePerUnit">Price Per Unit ($)</Label>
            <Input
              id="pricePerUnit"
              type="number"
              min="0"
              step="0.01"
              value={pricePerUnit}
              onChange={(e) => setPricePerUnit(Number(e.target.value))}
              placeholder="Selling price per unit"
            />
          </div>
          <div>
            <Label htmlFor="variableCost">Variable Cost Per Unit ($)</Label>
            <Input
              id="variableCost"
              type="number"
              min="0"
              step="0.01"
              value={variableCostPerUnit}
              onChange={(e) => setVariableCostPerUnit(Number(e.target.value))}
              placeholder="Materials, labor per unit..."
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Results</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!canCalculate ? (
            <p className="text-muted-foreground text-sm">
              {contribution <= 0 && pricePerUnit > 0
                ? "Price per unit must be greater than variable cost per unit."
                : "Enter values above to calculate your break-even point."}
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase">Break-Even Units</p>
                  <p className="text-3xl font-bold">{breakEvenUnits.toLocaleString()}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase">Break-Even Revenue</p>
                  <p className="text-3xl font-bold">{formatCurrency(breakEvenRevenue)}</p>
                </div>
              </div>

              <div className="border-t pt-4 space-y-2">
                <p className="text-sm font-medium">
                  You need to sell{" "}
                  <span className="font-bold">{breakEvenUnits.toLocaleString()} units</span> to break
                  even.
                </p>
                <p className="text-sm text-muted-foreground">
                  At {formatCurrency(pricePerUnit)} per unit with {formatCurrency(variableCostPerUnit)}{" "}
                  variable cost, each unit contributes {formatCurrency(contribution)} toward covering
                  your {formatCurrency(fixedCosts)} in fixed costs.
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
