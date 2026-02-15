"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "lucide-react"
import { AVAILABLE_YEARS } from "@/lib/crime-api"

interface YearSelectorProps {
  selectedYear: string
  onYearChange: (year: string) => void
  label?: string
  excludeYear?: string
}

export function YearSelector({ selectedYear, onYearChange, label = "Año", excludeYear }: YearSelectorProps) {
  const availableYears = excludeYear ? AVAILABLE_YEARS.filter((y) => y !== excludeYear) : AVAILABLE_YEARS

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <Select value={selectedYear} onValueChange={onYearChange}>
        <SelectTrigger className="w-full min-w-[120px] bg-card border-border">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <SelectValue placeholder="Año" />
          </div>
        </SelectTrigger>
        <SelectContent className="bg-card border-border">
          {availableYears.map((year) => (
            <SelectItem key={year} value={year}>
              {year}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
