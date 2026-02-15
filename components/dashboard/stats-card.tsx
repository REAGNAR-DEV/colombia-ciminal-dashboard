"use client"

import type React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatsCardProps {
  title: string
  value: string | number
  trend?: number
  description?: string
  icon?: React.ReactNode
  className?: string
}

export function StatsCard({ title, value, trend, description, icon, className }: StatsCardProps) {
  const TrendIcon = trend && trend > 0 ? TrendingUp : trend && trend < 0 ? TrendingDown : Minus
  const trendColor =
    trend && trend > 0 ? "text-destructive" : trend && trend < 0 ? "text-chart-2" : "text-muted-foreground"

  return (
    <Card className={cn("bg-card border-border", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">
          {typeof value === "number" ? value.toLocaleString("es-CO") : value}
        </div>
        {(trend !== undefined || description) && (
          <div className="flex items-center gap-1 mt-1">
            {trend !== undefined && (
              <>
                <TrendIcon className={cn("h-3 w-3", trendColor)} />
                <span className={cn("text-xs", trendColor)}>
                  {trend > 0 ? "+" : ""}
                  {trend}%
                </span>
              </>
            )}
            {description && <span className="text-xs text-muted-foreground ml-1">{description}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
