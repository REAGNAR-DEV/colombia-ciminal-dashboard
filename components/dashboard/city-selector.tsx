"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin } from "lucide-react"
import { AVAILABLE_CITIES } from "@/lib/crime-api"

interface CitySelectorProps {
  selectedCity: string
  onCityChange: (city: string) => void
  label?: string
}

export function CitySelector({ selectedCity, onCityChange, label = "Ciudad" }: CitySelectorProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <Select value={selectedCity} onValueChange={onCityChange}>
        <SelectTrigger className="w-full min-w-[180px] bg-card border-border">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <SelectValue placeholder="Seleccionar ciudad" />
          </div>
        </SelectTrigger>
        <SelectContent className="bg-card border-border">
          <SelectItem value="TODAS">Todas las ciudades</SelectItem>
          {AVAILABLE_CITIES.map((city) => (
            <SelectItem key={city} value={city}>
              {city}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
