"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Skull, ShoppingBag, Siren, AlertTriangle, Target } from "lucide-react"

interface CityStatsSummaryProps {
  city: string
  year: string
  data: {
    homicidios: number
    hurtos: number
    lesiones: number
    secuestros: number
    extorsion: number
    population: number
  }
}

export function CityStatsSummary({ city, year, data }: CityStatsSummaryProps) {
  const stats = [
    { label: "Homicidios", value: data.homicidios, icon: Skull, color: "text-destructive" },
    { label: "Hurtos", value: data.hurtos, icon: ShoppingBag, color: "text-chart-1" },
    { label: "Lesiones", value: data.lesiones, icon: Siren, color: "text-chart-3" },
    { label: "Secuestros", value: data.secuestros, icon: Users, color: "text-chart-4" },
    { label: "Extorsión", value: data.extorsion, icon: AlertTriangle, color: "text-chart-5" },
  ]

  // Calcular tasa por cada 100,000 habitantes
  const homicideRate = ((data.homicidios / data.population) * 100000).toFixed(1)

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-foreground flex items-center justify-between">
          <span>{city}</span>
          <span className="text-sm font-normal text-muted-foreground">{year}</span>
        </CardTitle>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {data.population.toLocaleString("es-CO")} hab.
          </span>
          <span className="flex items-center gap-1">
            <Target className="h-4 w-4" />
            Tasa homicidios: {homicideRate}/100k
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="p-3 rounded-lg bg-muted/30 border border-border">
                <div className="flex items-center gap-2 mb-1">
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                  <span className="text-xs text-muted-foreground">{stat.label}</span>
                </div>
                <p className="text-xl font-bold text-foreground">{stat.value.toLocaleString("es-CO")}</p>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
