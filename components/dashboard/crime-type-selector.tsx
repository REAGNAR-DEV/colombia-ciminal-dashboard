"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Skull, ShoppingBag, Siren, Users, AlertTriangle } from "lucide-react"

export type CrimeType = "homicidios" | "hurtos" | "lesiones" | "secuestros" | "extorsion"

interface CrimeTypeSelectorProps {
  selected: CrimeType
  onChange: (type: CrimeType) => void
}

const CRIME_TYPES: { id: CrimeType; label: string; icon: React.ReactNode }[] = [
  { id: "homicidios", label: "Homicidios", icon: <Skull className="h-4 w-4" /> },
  { id: "hurtos", label: "Hurtos", icon: <ShoppingBag className="h-4 w-4" /> },
  { id: "lesiones", label: "Lesiones", icon: <Siren className="h-4 w-4" /> },
  { id: "secuestros", label: "Secuestros", icon: <Users className="h-4 w-4" /> },
  { id: "extorsion", label: "Extorsión", icon: <AlertTriangle className="h-4 w-4" /> },
]

export function CrimeTypeSelector({ selected, onChange }: CrimeTypeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {CRIME_TYPES.map((type) => (
        <Button
          key={type.id}
          variant={selected === type.id ? "default" : "outline"}
          size="sm"
          onClick={() => onChange(type.id)}
          className={cn(
            "gap-2 transition-all",
            selected === type.id ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-secondary",
          )}
        >
          {type.icon}
          {type.label}
        </Button>
      ))}
    </div>
  )
}
