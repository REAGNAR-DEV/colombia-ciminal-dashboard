"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts"
import type { CrimeType } from "./crime-type-selector"

interface CityEvolutionChartProps {
  data: Array<{
    year: string
    homicidios: number
    hurtos: number
    lesiones: number
    secuestros: number
    extorsion: number
  }>
  city: string
  selectedCrime: CrimeType
  title?: string
}

const crimeLabels: Record<CrimeType, string> = {
  homicidios: "Homicidios",
  hurtos: "Hurtos",
  lesiones: "Lesiones",
  secuestros: "Secuestros",
  extorsion: "Extorsión",
}

const crimeColors: Record<CrimeType, string> = {
  homicidios: "#ef4444",
  hurtos: "#3b82f6",
  lesiones: "#f59e0b",
  secuestros: "#8b5cf6",
  extorsion: "#ec4899",
}

function CustomTooltip({ active, payload, label, crimeType }: any) {
  if (!active || !payload || !payload.length) return null

  return (
    <div className="rounded-lg border bg-background p-2 shadow-sm">
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <div className="flex items-center gap-2">
        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: crimeColors[crimeType as CrimeType] }} />
        <span className="font-medium text-foreground">
          {crimeLabels[crimeType as CrimeType]}: {payload[0]?.value?.toLocaleString("es-CO")}
        </span>
      </div>
    </div>
  )
}

export function CityEvolutionChart({
  data,
  city,
  selectedCrime,
  title = "Evolución Histórica",
}: CityEvolutionChartProps) {
  const chartConfig = {
    homicidios: { label: "Homicidios", color: crimeColors.homicidios },
    hurtos: { label: "Hurtos", color: crimeColors.hurtos },
    lesiones: { label: "Lesiones", color: crimeColors.lesiones },
    secuestros: { label: "Secuestros", color: crimeColors.secuestros },
    extorsion: { label: "Extorsión", color: crimeColors.extorsion },
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-foreground">{title}</CardTitle>
        <CardDescription>
          {city} - {crimeLabels[selectedCrime]} (2019-2024)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis
                dataKey="year"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => value.toLocaleString("es-CO")}
              />
              <Tooltip content={<CustomTooltip crimeType={selectedCrime} />} />
              <Line
                type="monotone"
                dataKey={selectedCrime}
                stroke={crimeColors[selectedCrime]}
                strokeWidth={3}
                dot={{ fill: crimeColors[selectedCrime], strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
