"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, MapPin } from "lucide-react"

interface Incident {
  id: string
  city: string
  department: string
  date: string
  weapon?: string
}

interface RecentIncidentsProps {
  incidents?: Incident[]
  title?: string
}

// Datos de muestra para mostrar incidentes recientes
const SAMPLE_INCIDENTS: Incident[] = [
  { id: "1", city: "BOGOTÁ D.C.", department: "CUNDINAMARCA", date: "2024-12-23", weapon: "ARMA DE FUEGO" },
  { id: "2", city: "MEDELLÍN", department: "ANTIOQUIA", date: "2024-12-23", weapon: "ARMA BLANCA" },
  { id: "3", city: "CALI", department: "VALLE DEL CAUCA", date: "2024-12-22", weapon: "ARMA DE FUEGO" },
  { id: "4", city: "BARRANQUILLA", department: "ATLÁNTICO", date: "2024-12-22", weapon: "CONTUNDENTES" },
  { id: "5", city: "CARTAGENA", department: "BOLÍVAR", date: "2024-12-21", weapon: "ARMA DE FUEGO" },
  { id: "6", city: "CÚCUTA", department: "NORTE DE SANTANDER", date: "2024-12-21", weapon: "ARMA BLANCA" },
]

export function RecentIncidents({
  incidents = SAMPLE_INCIDENTS,
  title = "Incidentes Recientes",
}: RecentIncidentsProps) {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Clock className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {incidents.map((incident) => (
            <div
              key={incident.id}
              className="flex items-start justify-between gap-4 pb-4 border-b border-border last:border-0 last:pb-0"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm font-medium text-foreground truncate">{incident.city}</span>
                </div>
                <p className="text-xs text-muted-foreground truncate">{incident.department}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge variant="outline" className="text-[10px] bg-secondary/50 text-muted-foreground border-border">
                  {incident.weapon || "N/A"}
                </Badge>
                <span className="text-[10px] text-muted-foreground font-mono">
                  {new Date(incident.date).toLocaleDateString("es-CO", {
                    day: "2-digit",
                    month: "short",
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
