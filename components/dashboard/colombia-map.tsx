"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin } from "lucide-react"
import { useState, useMemo } from "react"

interface ColombiaMapProps {
  data: { city: string; count: number }[]
  title?: string
  highlightCity?: string
}

const CITY_POSITIONS: Record<string, { x: number; y: number; dept: string }> = {
  "BOGOTÁ D.C.": { x: 268, y: 340, dept: "Cundinamarca" },
  MEDELLÍN: { x: 220, y: 270, dept: "Antioquia" },
  CALI: { x: 210, y: 395, dept: "Valle del Cauca" },
  BARRANQUILLA: { x: 230, y: 115, dept: "Atlántico" },
  CARTAGENA: { x: 198, y: 135, dept: "Bolívar" },
  CÚCUTA: { x: 310, y: 220, dept: "Norte de Santander" },
  BUCARAMANGA: { x: 290, y: 255, dept: "Santander" },
  PEREIRA: { x: 228, y: 340, dept: "Risaralda" },
  "SANTA MARTA": { x: 258, y: 105, dept: "Magdalena" },
  IBAGUÉ: { x: 248, y: 355, dept: "Tolima" },
  VILLAVICENCIO: { x: 310, y: 350, dept: "Meta" },
  MANIZALES: { x: 235, y: 325, dept: "Caldas" },
  PASTO: { x: 215, y: 470, dept: "Nariño" },
  NEIVA: { x: 258, y: 400, dept: "Huila" },
  ARMENIA: { x: 232, y: 345, dept: "Quindío" },
}

// Blue (safe) -> Yellow -> Orange -> Red (dangerous)
function getHeatColor(intensity: number): string {
  if (intensity <= 0.1) return "#3b82f6"   // blue
  if (intensity < 0.25) return "#06b6d4"   // cyan
  if (intensity < 0.4) return "#22c55e"    // green
  if (intensity < 0.55) return "#eab308"   // yellow
  if (intensity < 0.7) return "#f97316"    // orange
  if (intensity < 0.85) return "#ef4444"   // red
  return "#dc2626"                          // dark red
}

export function ColombiaMap({ data, title = "Mapa de Incidencia", highlightCity }: ColombiaMapProps) {
  const [hoveredCity, setHoveredCity] = useState<string | null>(null)

  const normalize = (s: string) =>
    s
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()

  const maxCount = useMemo(() => {
    const counts = data.map((d) => d.count).filter((c) => c > 0)
    return counts.length > 0 ? Math.max(...counts) : 1
  }, [data])

  const citiesWithData = useMemo(() => {
    return Object.entries(CITY_POSITIONS).map(([cityName, pos]) => {
      const match = data.find(
        (d) => normalize(d.city) === normalize(cityName),
      )
      const count = match?.count ?? 0
      const intensity = maxCount > 0 && count > 0 ? count / maxCount : 0
      const isHighlighted = highlightCity
        ? normalize(highlightCity) === normalize(cityName)
        : false

      return {
        name: cityName,
        ...pos,
        count,
        intensity,
        isHighlighted,
        color: count > 0 ? getHeatColor(intensity) : "#475569",
        radius: count > 0 ? Math.max(8, 8 + intensity * 16) : 6,
      }
    })
  }, [data, maxCount, highlightCity])

  const hoveredData = hoveredCity
    ? citiesWithData.find((c) => c.name === hoveredCity)
    : null

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <MapPin className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative w-full max-w-[460px] mx-auto">
          <svg viewBox="0 0 500 580" className="w-full h-auto">
            {/* Colombia silhouette - main territory */}
            <path
              d="M170 55 L195 48 L220 52 L245 42 L265 50 L290 42 L310 55
                 L325 70 L338 62 L350 72 L340 85 L330 95
                 L325 110 L335 125 L340 145 L345 165
                 L350 185 L348 205 L342 225 L335 245
                 L330 265 L328 285 L330 305 L335 320
                 L340 340 L345 355 L350 370 L355 390
                 L358 410 L362 430 L365 450 L360 470
                 L352 485 L340 495 L325 500 L310 505
                 L295 510 L280 508 L265 502 L252 498
                 L240 500 L228 505 L218 510 L208 505
                 L198 495 L190 480 L185 465 L182 450
                 L178 435 L175 420 L170 405 L165 390
                 L162 375 L158 360 L155 345 L152 330
                 L148 315 L145 300 L142 285 L140 270
                 L138 255 L135 240 L132 225 L130 210
                 L128 195 L130 180 L135 165 L140 148
                 L145 130 L148 115 L152 100 L155 85
                 L160 72 L170 55 Z"
              fill="#1e293b"
              stroke="#334155"
              strokeWidth="1.5"
            />

            {/* Eastern territory (Llanos / Amazonas) */}
            <path
              d="M340 145 L380 150 L410 175 L430 210 L440 250 L445 290
                 L440 330 L430 370 L420 410 L405 445 L385 470 L365 485
                 L352 485 L360 470 L365 450 L362 430 L358 410 L355 390
                 L350 370 L345 355 L340 340 L335 320 L330 305 L328 285
                 L330 265 L335 245 L342 225 L348 205 L350 185 L345 165 L340 145 Z"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1"
            />

            {/* Department borders (subtle grid) */}
            <g stroke="#334155" strokeWidth="0.4" fill="none" opacity="0.5">
              <line x1="170" y1="180" x2="340" y2="180" />
              <line x1="160" y1="250" x2="335" y2="250" />
              <line x1="150" y1="320" x2="340" y2="320" />
              <line x1="160" y1="390" x2="355" y2="390" />
              <line x1="175" y1="455" x2="360" y2="455" />
              <line x1="250" y1="100" x2="250" y2="500" />
              <line x1="300" y1="150" x2="300" y2="480" />
            </g>

            {/* Pacific coast */}
            <path
              d="M130 210 L122 220 L118 235 L120 250 L125 265 L128 280
                 L130 295 L135 310 L140 325 L145 340 L150 355 L155 370
                 L158 385 L162 400 L165 415 L168 430 L172 445 L178 460 L185 465"
              fill="none"
              stroke="#334155"
              strokeWidth="0.8"
              opacity="0.5"
            />

            {/* City bubbles */}
            {citiesWithData.map((city) => {
              const isActive = hoveredCity === city.name || city.isHighlighted
              return (
                <g
                  key={city.name}
                  onMouseEnter={() => setHoveredCity(city.name)}
                  onMouseLeave={() => setHoveredCity(null)}
                  style={{ cursor: "pointer" }}
                >
                  {/* Glow ring for active / hovered */}
                  {isActive && (
                    <>
                      <circle
                        cx={city.x}
                        cy={city.y}
                        r={city.radius + 10}
                        fill="none"
                        stroke={city.isHighlighted ? "#3b82f6" : city.color}
                        strokeWidth="2"
                        opacity="0.4"
                      >
                        <animate
                          attributeName="r"
                          values={`${city.radius + 8};${city.radius + 14};${city.radius + 8}`}
                          dur="2s"
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          values="0.4;0.15;0.4"
                          dur="2s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    </>
                  )}

                  {/* Main circle */}
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r={isActive ? city.radius + 3 : city.radius}
                    fill={city.count > 0 ? city.color : "#334155"}
                    stroke={isActive ? "white" : city.count > 0 ? city.color : "#475569"}
                    strokeWidth={isActive ? 2 : 1}
                    opacity={city.count > 0 ? 0.9 : 0.4}
                  />

                  {/* Center dot */}
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r={2.5}
                    fill="white"
                    opacity={city.count > 0 ? 0.9 : 0.3}
                  />

                  {/* Label */}
                  <text
                    x={city.x}
                    y={city.y - city.radius - 5}
                    textAnchor="middle"
                    fill={isActive ? "white" : "#94a3b8"}
                    fontSize={isActive ? "10" : "8"}
                    fontWeight={isActive ? "700" : "400"}
                  >
                    {city.name === "BOGOTÁ D.C."
                      ? "BOGOTA"
                      : city.name === "SANTA MARTA"
                        ? "STA MARTA"
                        : city.name}
                  </text>
                </g>
              )
            })}
          </svg>

          {/* Tooltip */}
          {hoveredData && (
            <div className="absolute top-4 right-4 bg-card border border-border rounded-lg p-3 shadow-xl z-10 min-w-[160px]">
              <div className="font-semibold text-foreground text-sm">{hoveredData.name}</div>
              <div className="text-xs text-muted-foreground mb-2">{hoveredData.dept}</div>
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: hoveredData.count > 0 ? hoveredData.color : "#475569" }}
                />
                <span className="text-foreground font-bold tabular-nums">
                  {hoveredData.count > 0
                    ? hoveredData.count.toLocaleString("es-CO") + " casos"
                    : "Sin datos"}
                </span>
              </div>
            </div>
          )}

          {/* Heat legend */}
          <div className="mt-4 p-3 rounded-lg border border-border bg-muted/20">
            <div className="text-xs font-medium text-foreground mb-2">Nivel de incidencia</div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-muted-foreground shrink-0">Bajo</span>
              <div className="flex-1 h-3 rounded-full overflow-hidden flex">
                {["#3b82f6", "#06b6d4", "#22c55e", "#eab308", "#f97316", "#ef4444", "#dc2626"].map(
                  (c) => (
                    <div key={c} className="flex-1" style={{ backgroundColor: c }} />
                  ),
                )}
              </div>
              <span className="text-[10px] text-muted-foreground shrink-0">Alto</span>
            </div>
            {highlightCity && (
              <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border">
                <div className="w-3 h-3 rounded-full border-2 border-white bg-primary" />
                <span className="text-xs text-foreground font-medium">
                  {highlightCity} (seleccionada)
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
