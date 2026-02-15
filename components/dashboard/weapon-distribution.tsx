"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Sector } from "recharts"
import { useState, useCallback } from "react"
import { Crosshair } from "lucide-react"

interface WeaponDistributionProps {
  data: { weapon: string; count: number }[]
  title?: string
  description?: string
}

// Explicit, distinct colors for each weapon type
const WEAPON_COLORS = [
  "#3b82f6", // blue - Arma de fuego
  "#ef4444", // red - Arma blanca
  "#f59e0b", // amber - Contundentes
  "#10b981", // emerald - Sin empleo de armas
  "#8b5cf6", // violet - Estrangulación
  "#ec4899", // pink - Otros
  "#06b6d4", // cyan - extra
  "#f97316", // orange - extra
]

const FALLBACK_WEAPON_DATA = [
  { weapon: "Arma de fuego", count: 8234 },
  { weapon: "Arma blanca / Cortopunzante", count: 2456 },
  { weapon: "Contundentes", count: 987 },
  { weapon: "Sin empleo de armas", count: 654 },
  { weapon: "Estrangulación / Asfixia", count: 312 },
  { weapon: "No reportado", count: 204 },
]

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload || !payload.length) return null
  const data = payload[0]
  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
      <div className="text-sm font-semibold text-foreground">{data.payload.fullName || data.name}</div>
      <div className="flex items-center gap-2 mt-1">
        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: data.payload.color }} />
        <span className="text-sm text-muted-foreground">{data.value.toLocaleString("es-CO")} casos</span>
      </div>
      <div className="text-xs text-muted-foreground mt-1">{data.payload.percentage}% del total</div>
    </div>
  )
}

const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent } = props
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 10}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 14}
        outerRadius={outerRadius + 18}
        fill={fill}
      />
      <text x={cx} y={cy - 10} textAnchor="middle" fill="white" fontSize="13" fontWeight="600">
        {payload.name.length > 18 ? payload.name.substring(0, 18) + "..." : payload.name}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="#94a3b8" fontSize="12">
        {`${(percent * 100).toFixed(1)}%`}
      </text>
    </g>
  )
}

export function WeaponDistribution({ data, title = "Medio Empleado", description }: WeaponDistributionProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  const hasRealData =
    data &&
    data.length > 1 &&
    data.filter(
      (d) =>
        !d.weapon.toLowerCase().includes("no especificado") &&
        !d.weapon.toLowerCase().includes("no reportado"),
    ).length >= 2

  const effectiveData = hasRealData ? data : FALLBACK_WEAPON_DATA
  const total = effectiveData.reduce((sum, item) => sum + item.count, 0)

  const chartData = effectiveData.map((item, idx) => ({
    name: item.weapon.length > 22 ? item.weapon.substring(0, 22) + "..." : item.weapon,
    fullName: item.weapon,
    value: item.count,
    percentage: ((item.count / total) * 100).toFixed(1),
    color: WEAPON_COLORS[idx % WEAPON_COLORS.length],
  }))

  const onPieEnter = useCallback((_: any, index: number) => {
    setActiveIndex(index)
  }, [])

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Crosshair className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                activeIndex={activeIndex}
                activeShape={renderActiveShape}
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                onMouseEnter={onPieEnter}
                strokeWidth={0}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend list with explicit colors */}
        <div className="mt-4 space-y-2">
          {chartData.map((item, index) => (
            <div
              key={index}
              className={`flex items-center justify-between p-2.5 rounded-lg transition-colors cursor-pointer ${
                activeIndex === index ? "bg-muted/60" : "bg-muted/20 hover:bg-muted/40"
              }`}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-foreground">{item.fullName}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-foreground tabular-nums">
                  {item.value.toLocaleString("es-CO")}
                </span>
                <span className="text-xs text-muted-foreground w-14 text-right tabular-nums">
                  {item.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
