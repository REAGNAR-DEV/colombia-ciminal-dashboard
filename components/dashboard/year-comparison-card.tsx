"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Minus, ArrowRight, CheckCircle2, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface ComparisonData {
  year1: number
  year2: number
  change: number
}

interface YearComparisonCardProps {
  city: string
  year1: string
  year2: string
  data: {
    homicidios: ComparisonData
    hurtos: ComparisonData
    lesiones: ComparisonData
    secuestros: ComparisonData
    extorsion: ComparisonData
  }
  population: number
}

const crimeLabels: Record<string, string> = {
  homicidios: "Homicidios",
  hurtos: "Hurtos",
  lesiones: "Lesiones Personales",
  secuestros: "Secuestros",
  extorsion: "Extorsión",
}

export function YearComparisonCard({ city, year1, year2, data, population }: YearComparisonCardProps) {
  const crimeTypes = Object.keys(data) as Array<keyof typeof data>

  // Contar mejoras y empeoramientos (negativo = mejoró, positivo = empeoró)
  const improvements = crimeTypes.filter((type) => data[type].change < 0).length
  const worsenings = crimeTypes.filter((type) => data[type].change > 0).length

  const overallStatus = improvements > worsenings ? "improved" : improvements < worsenings ? "worsened" : "stable"

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-foreground flex items-center gap-2">
              {city}
              {overallStatus === "improved" && (
                <span className="flex items-center gap-1 text-sm font-normal text-emerald-500">
                  <CheckCircle2 className="h-4 w-4" /> Mejoró
                </span>
              )}
              {overallStatus === "worsened" && (
                <span className="flex items-center gap-1 text-sm font-normal text-destructive">
                  <XCircle className="h-4 w-4" /> Empeoró
                </span>
              )}
            </CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              Comparación {year1} <ArrowRight className="h-3 w-3" /> {year2}
              <span className="text-muted-foreground">· Población: {population.toLocaleString("es-CO")}</span>
            </CardDescription>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-500">{improvements} mejoraron</span>
            <span className="px-2 py-1 rounded bg-destructive/10 text-destructive">{worsenings} empeoraron</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {crimeTypes.map((type) => {
            const item = data[type]
            const isImproved = item.change < 0
            const isWorsened = item.change > 0
            const TrendIcon = isImproved ? TrendingDown : isWorsened ? TrendingUp : Minus

            return (
              <div
                key={type}
                className={cn(
                  "p-3 rounded-lg border",
                  isImproved && "bg-emerald-500/5 border-emerald-500/20",
                  isWorsened && "bg-destructive/5 border-destructive/20",
                  !isImproved && !isWorsened && "bg-muted/30 border-border",
                )}
              >
                <p className="text-xs text-muted-foreground mb-2">{crimeLabels[type]}</p>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-lg font-bold text-foreground">{item.year2.toLocaleString("es-CO")}</p>
                    <p className="text-xs text-muted-foreground">antes: {item.year1.toLocaleString("es-CO")}</p>
                  </div>
                  <div
                    className={cn(
                      "flex items-center gap-1 text-sm font-medium",
                      isImproved && "text-emerald-500",
                      isWorsened && "text-destructive",
                      !isImproved && !isWorsened && "text-muted-foreground",
                    )}
                  >
                    <TrendIcon className="h-4 w-4" />
                    <span>
                      {item.change > 0 ? "+" : ""}
                      {item.change.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
