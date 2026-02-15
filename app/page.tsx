"use client"

import { useState, useEffect, useMemo } from "react"
import { StatsCard } from "@/components/dashboard/stats-card"
import { CrimeTrendChart } from "@/components/dashboard/crime-trend-chart"
import { CityRanking } from "@/components/dashboard/city-ranking"
import { WeaponDistribution } from "@/components/dashboard/weapon-distribution"
import { ColombiaMap } from "@/components/dashboard/colombia-map"
import { CrimeTypeSelector, type CrimeType } from "@/components/dashboard/crime-type-selector"
import { DataSources } from "@/components/dashboard/data-sources"
import { CitySelector } from "@/components/dashboard/city-selector"
import { YearSelector } from "@/components/dashboard/year-selector"
import { YearComparisonCard } from "@/components/dashboard/year-comparison-card"
import { CityEvolutionChart } from "@/components/dashboard/city-evolution-chart"
import { CityStatsSummary } from "@/components/dashboard/city-stats-summary"
import {
  MOCK_DATA,
  MOCK_OTHER_CRIMES,
  fetchCrimeStats,
  type CrimeStats,
  CITY_DATA,
  CITY_WEAPON_DATA,
  AVAILABLE_CITIES,
  getCityStats,
  compareCityYears,
  getCityEvolution,
} from "@/lib/crime-api"
import { Skull, ShoppingBag, Siren, Users, AlertTriangle, Shield, Activity, GitCompare, Code } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export default function CrimeDashboard() {
  const [selectedCrime, setSelectedCrime] = useState<CrimeType>("homicidios")
  const [stats, setStats] = useState<CrimeStats>(MOCK_DATA)
  const [isLoading, setIsLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<string>("")

  const [selectedCity, setSelectedCity] = useState<string>("BOGOTÁ D.C.")
  const [compareYear1, setCompareYear1] = useState<string>("2024")
  const [compareYear2, setCompareYear2] = useState<string>("2025")
  const [activeTab, setActiveTab] = useState<string>("overview")

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      try {
        const data = await fetchCrimeStats("homicidios")
        if (data.total > 0) {
          setStats(data)
        }
        setLastUpdate(new Date().toLocaleString("es-CO"))
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  const cityStats = useMemo(() => {
    if (selectedCity === "TODAS") return null
    return getCityStats(selectedCity, compareYear2)
  }, [selectedCity, compareYear2])

  const cityComparison = useMemo(() => {
    if (selectedCity === "TODAS") return null
    return compareCityYears(selectedCity, compareYear1, compareYear2)
  }, [selectedCity, compareYear1, compareYear2])

  const cityEvolution = useMemo(() => {
    if (selectedCity === "TODAS") return []
    return getCityEvolution(selectedCity)
  }, [selectedCity])

  // Build map data showing ALL cities for the selected crime + year
  const allCitiesMapData = useMemo(() => {
    const year = compareYear2
    const crime = selectedCrime
    return AVAILABLE_CITIES.filter((c) => c !== "TODAS").map((cityName) => {
      const cd = CITY_DATA[cityName]
      if (!cd || !cd.years[year]) return { city: cityName, count: 0 }
      const yearData = cd.years[year]
      const count = (yearData as any)[crime] ?? 0
      return { city: cityName, count }
    })
  }, [compareYear2, selectedCrime])

  const getCurrentStats = () => {
    if (selectedCity === "TODAS") {
      if (selectedCrime === "homicidios") return stats
      const otherCrime = MOCK_OTHER_CRIMES[selectedCrime as keyof typeof MOCK_OTHER_CRIMES]
      return {
        ...stats,
        total: otherCrime.total,
        trend: otherCrime.trend,
        byCity: otherCrime.byCity,
      }
    }

    // Datos específicos de la ciudad
    const cityData = CITY_DATA[selectedCity]
    if (!cityData) return stats

    const yearData = cityData.years[compareYear2]
    if (!yearData) return stats

    const prevYearData = cityData.years[compareYear1]
    const currentValue = yearData[selectedCrime as keyof typeof yearData] as number
    const prevValue = prevYearData ? (prevYearData[selectedCrime as keyof typeof prevYearData] as number) : currentValue
    const trend = prevValue > 0 ? ((currentValue - prevValue) / prevValue) * 100 : 0

    return {
      ...stats,
      total: currentValue,
      trend: Math.round(trend * 10) / 10,
      byCity: [{ city: selectedCity, count: currentValue }],
    }
  }

  const currentStats = getCurrentStats()

  const getCrimeIcon = () => {
    switch (selectedCrime) {
      case "homicidios":
        return <Skull className="h-5 w-5" />
      case "hurtos":
        return <ShoppingBag className="h-5 w-5" />
      case "lesiones":
        return <Siren className="h-5 w-5" />
      case "secuestros":
        return <Users className="h-5 w-5" />
      case "extorsion":
        return <AlertTriangle className="h-5 w-5" />
    }
  }

  const handleRefresh = async () => {
    setIsLoading(true)
    try {
      const data = await fetchCrimeStats("homicidios")
      if (data.total > 0) {
        setStats(data)
      }
      setLastUpdate(new Date().toLocaleString("es-CO"))
    } catch (error) {
      console.error("Error refreshing data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Dashboard de Criminalidad</h1>
                <p className="text-sm text-muted-foreground">Colombia · Datos Abiertos en Tiempo Real</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-chart-2/10 text-chart-2 border-chart-2/30">
                <Activity className="h-3 w-3 mr-1" />
                En vivo
              </Badge>
              {isLoading && (
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                  Cargando...
                </Badge>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-4 mb-6 p-4 bg-card/50 rounded-lg border border-border">
          <div className="flex flex-wrap items-end gap-4">
            <CitySelector selectedCity={selectedCity} onCityChange={setSelectedCity} label="Filtrar por ciudad" />
            <YearSelector selectedYear={compareYear1} onYearChange={setCompareYear1} label="Año base" />
            <YearSelector
              selectedYear={compareYear2}
              onYearChange={setCompareYear2}
              label="Año comparar"
              excludeYear={compareYear1}
            />
          </div>
          <div className="flex-1">
            <CrimeTypeSelector selected={selectedCrime} onChange={setSelectedCrime} />
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="bg-card border border-border">
            <TabsTrigger value="overview">Vista General</TabsTrigger>
            <TabsTrigger value="comparison" className="flex items-center gap-1">
              <GitCompare className="h-4 w-4" />
              Comparación Anual
            </TabsTrigger>
            <TabsTrigger value="evolution">Evolución Histórica</TabsTrigger>
          </TabsList>

          {/* Tab: Vista General */}
          <TabsContent value="overview" className="mt-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatsCard
                title={`Total ${selectedCrime.charAt(0).toUpperCase() + selectedCrime.slice(1)}`}
                value={currentStats.total}
                trend={currentStats.trend}
                description={`${compareYear1} vs ${compareYear2}`}
                icon={getCrimeIcon()}
              />
              <StatsCard
                title={selectedCity === "TODAS" ? "Ciudad con Mayor Incidencia" : "Ciudad Seleccionada"}
                value={selectedCity === "TODAS" ? currentStats.byCity[0]?.city || "N/A" : selectedCity}
                description={`${currentStats.byCity[0]?.count.toLocaleString("es-CO") || 0} casos`}
              />
              <StatsCard
                title="Promedio Mensual"
                value={Math.round(currentStats.total / 12)}
                description="casos por mes"
              />
              <StatsCard
                title={selectedCity === "TODAS" ? "Departamentos Afectados" : "Población"}
                value={selectedCity === "TODAS" ? "32" : cityStats?.population.toLocaleString("es-CO") || "N/A"}
                description={selectedCity === "TODAS" ? "de 32 departamentos" : "habitantes"}
              />
            </div>

            {/* City Summary if selected */}
            {selectedCity !== "TODAS" && cityStats && (
              <div className="mb-6">
                <CityStatsSummary city={selectedCity} year={compareYear2} data={cityStats} />
              </div>
            )}

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {selectedCity !== "TODAS" && cityEvolution.length > 0 ? (
                <CityEvolutionChart
                  data={cityEvolution}
                  city={selectedCity}
                  selectedCrime={selectedCrime}
                  title={`Evolución ${selectedCrime}`}
                />
              ) : (
                <CrimeTrendChart
                  data={stats.byMonth}
                  title="Tendencia Mensual"
                  description="Evolución de casos en los últimos 12 meses"
                />
              )}
              <ColombiaMap
                data={allCitiesMapData}
                title={`Mapa de Incidencia - ${selectedCrime} (${compareYear2})`}
                highlightCity={selectedCity !== "TODAS" ? selectedCity : undefined}
              />
            </div>

            {/* Secondary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <CityRanking
                data={selectedCity === "TODAS" ? currentStats.byCity : MOCK_DATA.byCity}
                title="Top 10 Ciudades"
                description="Mayor número de casos reportados"
                maxItems={10}
                highlightCity={selectedCity !== "TODAS" ? selectedCity : undefined}
              />
              <WeaponDistribution
                data={selectedCity !== "TODAS" && CITY_WEAPON_DATA[selectedCity] ? CITY_WEAPON_DATA[selectedCity] : stats.byWeapon}
                title={selectedCity !== "TODAS" ? `Medio Empleado - ${selectedCity}` : "Medio Empleado"}
                description="Distribución por tipo de arma o medio"
              />
            </div>
          </TabsContent>

          {/* Tab: Comparación Anual */}
          <TabsContent value="comparison" className="mt-6">
            {selectedCity !== "TODAS" && cityComparison ? (
              <div className="space-y-6">
                <YearComparisonCard
                  city={cityComparison.city}
                  year1={cityComparison.year1}
                  year2={cityComparison.year2}
                  data={cityComparison}
                  population={cityComparison.population}
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <CityEvolutionChart
                    data={cityEvolution}
                    city={selectedCity}
                    selectedCrime={selectedCrime}
                    title={`Tendencia ${selectedCrime} (2019-2026)`}
                  />
                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle>Análisis de la Comparación</CardTitle>
                      <CardDescription>
                        Resumen del cambio entre {compareYear1} y {compareYear2}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {Object.entries(cityComparison)
                        .filter(([key]) =>
                          ["homicidios", "hurtos", "lesiones", "secuestros", "extorsion"].includes(key),
                        )
                        .map(([key, value]) => {
                          const data = value as { year1: number; year2: number; change: number }
                          const improved = data.change < 0
                          const labels: Record<string, string> = {
                            homicidios: "Homicidios",
                            hurtos: "Hurtos",
                            lesiones: "Lesiones",
                            secuestros: "Secuestros",
                            extorsion: "Extorsión",
                          }
                          return (
                            <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                              <span className="font-medium">{labels[key]}</span>
                              <div className="flex items-center gap-4">
                                <span className="text-muted-foreground">
                                  {data.year1.toLocaleString("es-CO")} → {data.year2.toLocaleString("es-CO")}
                                </span>
                                <Badge
                                  variant={improved ? "default" : "destructive"}
                                  className={improved ? "bg-emerald-500" : ""}
                                >
                                  {data.change > 0 ? "+" : ""}
                                  {data.change.toFixed(1)}%
                                </Badge>
                              </div>
                            </div>
                          )
                        })}
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : (
              <Card className="bg-card border-border">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <GitCompare className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium text-foreground mb-2">Selecciona una ciudad para comparar</p>
                  <p className="text-sm text-muted-foreground">
                    Usa el selector de ciudad arriba para ver la comparación año a año
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Tab: Evolución Histórica */}
          <TabsContent value="evolution" className="mt-6">
            {selectedCity !== "TODAS" && cityEvolution.length > 0 ? (
              <div className="space-y-6">
                <CityStatsSummary city={selectedCity} year={compareYear2} data={cityStats!} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <CityEvolutionChart
                    data={cityEvolution}
                    city={selectedCity}
                    selectedCrime="homicidios"
                    title="Evolución Homicidios"
                  />
                  <CityEvolutionChart
                    data={cityEvolution}
                    city={selectedCity}
                    selectedCrime="hurtos"
                    title="Evolución Hurtos"
                  />
                  <CityEvolutionChart
                    data={cityEvolution}
                    city={selectedCity}
                    selectedCrime="lesiones"
                    title="Evolución Lesiones"
                  />
                  <CityEvolutionChart
                    data={cityEvolution}
                    city={selectedCity}
                    selectedCrime="extorsion"
                    title="Evolución Extorsión"
                  />
                </div>
              </div>
            ) : (
              <Card className="bg-card border-border">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Activity className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium text-foreground mb-2">Selecciona una ciudad</p>
                  <p className="text-sm text-muted-foreground">
                    Usa el selector de ciudad para ver la evolución histórica de criminalidad
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Data Sources */}
        <DataSources lastUpdate={lastUpdate} onRefresh={handleRefresh} isLoading={isLoading} />

        {/* Footer */}
        <footer className="mt-8 pt-6 border-t border-border">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <p>
              Datos proporcionados por{" "}
              <a
                href="https://www.datos.gov.co"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Datos Abiertos Colombia
              </a>{" "}
              y la{" "}
              <a
                href="https://www.policia.gov.co/estadistica-delictiva"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Policía Nacional
              </a>
            </p>
            <p>Dashboard creado con fines informativos · {new Date().getFullYear()}</p>
          </div>
          <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Code className="h-3.5 w-3.5 text-primary" />
            <span>Powered by</span>
            <span className="font-semibold text-foreground">Sebastian R.</span>
          </div>
        </footer>
      </main>
    </div>
  )
}
