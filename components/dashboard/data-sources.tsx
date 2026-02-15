"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Database, ExternalLink, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface DataSourcesProps {
  lastUpdate?: string
  onRefresh?: () => void
  isLoading?: boolean
}

const SOURCES = [
  {
    name: "Datos Abiertos Colombia",
    url: "https://www.datos.gov.co",
    dataset: "HOMICIDIO (m8fd-ahd9)",
    status: "active",
  },
  {
    name: "Policía Nacional",
    url: "https://www.policia.gov.co/estadistica-delictiva",
    dataset: "SIEDCO",
    status: "active",
  },
  {
    name: "Fiscalía General",
    url: "https://www.fiscalia.gov.co/colombia/gestion/estadisticas",
    dataset: "Conteo de Víctimas",
    status: "active",
  },
]

export function DataSources({ lastUpdate, onRefresh, isLoading }: DataSourcesProps) {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Database className="h-5 w-5 text-primary" />
          Fuentes de Datos
        </CardTitle>
        {onRefresh && (
          <Button variant="ghost" size="icon" onClick={onRefresh} disabled={isLoading} className="h-8 w-8">
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {SOURCES.map((source) => (
            <div key={source.name} className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-foreground hover:text-primary flex items-center gap-1"
                >
                  {source.name}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <p className="text-xs text-muted-foreground truncate">{source.dataset}</p>
              </div>
              <Badge
                variant="outline"
                className={`text-[10px] ${
                  source.status === "active"
                    ? "bg-chart-2/20 text-chart-2 border-chart-2/30"
                    : "bg-destructive/20 text-destructive border-destructive/30"
                }`}
              >
                {source.status === "active" ? "Activo" : "Inactivo"}
              </Badge>
            </div>
          ))}
        </div>
        {lastUpdate && (
          <p className="text-[10px] text-muted-foreground mt-4 pt-4 border-t border-border">
            Última actualización: {lastUpdate}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
