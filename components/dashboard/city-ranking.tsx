"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { MapPin } from "lucide-react"

interface CityRankingProps {
  data: { city: string; count: number }[]
  title?: string
  description?: string
  maxItems?: number
}

export function CityRanking({ data, title = "Ranking por Ciudad", description, maxItems = 10 }: CityRankingProps) {
  const maxCount = Math.max(...data.map((d) => d.count))
  const displayData = data.slice(0, maxItems)

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <MapPin className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayData.map((item, index) => (
            <div key={item.city} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="text-muted-foreground font-mono w-6">{index + 1}.</span>
                  <span className="text-foreground font-medium truncate max-w-[180px]">{item.city}</span>
                </span>
                <span className="text-muted-foreground font-mono">{item.count.toLocaleString("es-CO")}</span>
              </div>
              <Progress value={(item.count / maxCount) * 100} className="h-2 bg-secondary" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
