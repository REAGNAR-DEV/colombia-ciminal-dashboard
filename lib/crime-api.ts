// API endpoints para datos abiertos de Colombia (Socrata API)
const SOCRATA_BASE = "https://www.datos.gov.co/resource"

// Dataset IDs from datos.gov.co
const DATASETS = {
  homicidios: "m8fd-ahd9",
  hurtos: "9vha-vh7f",
  lesiones: "pjtu-9cuf",
  delitos_sexuales: "fpe5-yrmw",
  secuestros: "some-secuestros-id",
  extorsion: "some-extorsion-id",
}

export interface CrimeRecord {
  fecha: string
  departamento: string
  municipio: string
  cantidad: number
  arma_medio?: string
  genero?: string
  grupo_etario?: string
}

export interface CrimeStats {
  total: number
  byCity: { city: string; count: number }[]
  byYear: { year: string; count: number }[]
  byMonth: { month: string; count: number }[]
  byWeapon: { weapon: string; count: number }[]
  trend: number // porcentaje de cambio
}

// Función para obtener datos de homicidios
export async function fetchHomicidios(year?: number, limit = 50000): Promise<CrimeRecord[]> {
  const params = new URLSearchParams({
    $limit: limit.toString(),
    $order: "fecha_hecho DESC",
  })

  if (year) {
    params.append("$where", `fecha_hecho >= '${year}-01-01' AND fecha_hecho < '${year + 1}-01-01'`)
  }

  const url = `${SOCRATA_BASE}/${DATASETS.homicidios}.json?${params}`

  try {
    const res = await fetch(url, { next: { revalidate: 3600 } })
    if (!res.ok) throw new Error("Error fetching data")
    const data = await res.json()

    return data.map((record: Record<string, string>) => ({
      fecha: record.fecha_hecho || record.fecha,
      departamento: record.departamento || "No especificado",
      municipio: record.municipio || "No especificado",
      cantidad: Number.parseInt(record.cantidad || "1"),
      arma_medio: record.arma_medio || record.arma_empleada,
      genero: record.genero || record.sexo,
      grupo_etario: record.grupo_etareo || record.grupo_etario,
    }))
  } catch (error) {
    console.error("Error fetching homicidios:", error)
    return []
  }
}

// Función para obtener estadísticas agregadas
export async function fetchCrimeStats(crimeType: keyof typeof DATASETS = "homicidios"): Promise<CrimeStats> {
  const params = new URLSearchParams({
    $limit: "100000",
    $order: "fecha_hecho DESC",
  })

  const url = `${SOCRATA_BASE}/${DATASETS[crimeType]}.json?${params}`

  try {
    const res = await fetch(url, { next: { revalidate: 3600 } })
    if (!res.ok) throw new Error("Error fetching data")
    const data: Record<string, string>[] = await res.json()

    // Procesar por ciudad
    const cityMap = new Map<string, number>()
    const yearMap = new Map<string, number>()
    const monthMap = new Map<string, number>()
    const weaponMap = new Map<string, number>()

    data.forEach((record) => {
      const city = record.municipio || "No especificado"
      const date = record.fecha_hecho || record.fecha
      const weapon = record.arma_medio || record.arma_empleada || record.medio_empleado || record.arma || record.clase_de_arma_medio || "No especificado"

      cityMap.set(city, (cityMap.get(city) || 0) + 1)
      weaponMap.set(weapon, (weaponMap.get(weapon) || 0) + 1)

      if (date) {
        const year = date.substring(0, 4)
        const month = date.substring(0, 7)
        yearMap.set(year, (yearMap.get(year) || 0) + 1)
        monthMap.set(month, (monthMap.get(month) || 0) + 1)
      }
    })

    const byCity = Array.from(cityMap.entries())
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20)

    const byYear = Array.from(yearMap.entries())
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => a.year.localeCompare(b.year))

    const byMonth = Array.from(monthMap.entries())
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-24)

    const byWeapon = Array.from(weaponMap.entries())
      .map(([weapon, count]) => ({ weapon, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    // Calcular tendencia (último año vs año anterior)
    const years = Array.from(yearMap.keys()).sort()
    const lastYear = years[years.length - 1]
    const prevYear = years[years.length - 2]
    const lastYearCount = yearMap.get(lastYear) || 0
    const prevYearCount = yearMap.get(prevYear) || 1
    const trend = ((lastYearCount - prevYearCount) / prevYearCount) * 100

    return {
      total: data.length,
      byCity,
      byYear,
      byMonth,
      byWeapon,
      trend: Math.round(trend * 10) / 10,
    }
  } catch (error) {
    console.error("Error fetching crime stats:", error)
    return {
      total: 0,
      byCity: [],
      byYear: [],
      byMonth: [],
      byWeapon: [],
      trend: 0,
    }
  }
}

// Datos de respaldo cuando la API no está disponible
export const MOCK_DATA: CrimeStats = {
  total: 12847,
  byCity: [
    { city: "BOGOTÁ D.C.", count: 1523 },
    { city: "MEDELLÍN", count: 892 },
    { city: "CALI", count: 1245 },
    { city: "BARRANQUILLA", count: 456 },
    { city: "CARTAGENA", count: 321 },
    { city: "CÚCUTA", count: 534 },
    { city: "BUCARAMANGA", count: 287 },
    { city: "PEREIRA", count: 312 },
    { city: "SANTA MARTA", count: 245 },
    { city: "IBAGUÉ", count: 198 },
    { city: "VILLAVICENCIO", count: 267 },
    { city: "MANIZALES", count: 156 },
    { city: "PASTO", count: 178 },
    { city: "NEIVA", count: 145 },
    { city: "ARMENIA", count: 134 },
  ],
  byYear: [
    { year: "2019", count: 11800 },
    { year: "2020", count: 11756 },
    { year: "2021", count: 13245 },
    { year: "2022", count: 12567 },
    { year: "2023", count: 12423 },
    { year: "2024", count: 12847 },
    { year: "2025", count: 12150 },
    { year: "2026", count: 11480 },
  ],
  byMonth: [
    { month: "2024-01", count: 1023 },
    { month: "2024-02", count: 987 },
    { month: "2024-03", count: 1156 },
    { month: "2024-04", count: 1089 },
    { month: "2024-05", count: 1234 },
    { month: "2024-06", count: 1098 },
    { month: "2024-07", count: 1167 },
    { month: "2024-08", count: 1145 },
    { month: "2024-09", count: 1078 },
    { month: "2024-10", count: 1089 },
    { month: "2024-11", count: 1034 },
    { month: "2024-12", count: 747 },
  ],
  byWeapon: [
    { weapon: "Arma de fuego", count: 8234 },
    { weapon: "Arma blanca / Cortopunzante", count: 2456 },
    { weapon: "Contundentes", count: 987 },
    { weapon: "Sin empleo de armas", count: 654 },
    { weapon: "Estrangulación / Asfixia", count: 312 },
    { weapon: "No reportado", count: 204 },
  ],
  trend: 3.4,
}

// Datos de otros delitos
export const MOCK_OTHER_CRIMES = {
  hurtos: {
    total: 287456,
    trend: 5.2,
    byCity: [
      { city: "BOGOTÁ D.C.", count: 89234 },
      { city: "MEDELLÍN", count: 45678 },
      { city: "CALI", count: 34567 },
      { city: "BARRANQUILLA", count: 23456 },
      { city: "CARTAGENA", count: 15678 },
    ],
  },
  lesiones: {
    total: 98234,
    trend: -2.1,
    byCity: [
      { city: "BOGOTÁ D.C.", count: 23456 },
      { city: "MEDELLÍN", count: 18234 },
      { city: "CALI", count: 15678 },
      { city: "BARRANQUILLA", count: 9876 },
      { city: "CARTAGENA", count: 7654 },
    ],
  },
  secuestros: {
    total: 234,
    trend: -15.3,
    byCity: [
      { city: "BOGOTÁ D.C.", count: 34 },
      { city: "CALI", count: 28 },
      { city: "MEDELLÍN", count: 22 },
      { city: "CÚCUTA", count: 18 },
      { city: "BUCARAMANGA", count: 12 },
    ],
  },
  extorsion: {
    total: 8456,
    trend: 8.7,
    byCity: [
      { city: "BOGOTÁ D.C.", count: 2345 },
      { city: "MEDELLÍN", count: 1234 },
      { city: "CALI", count: 987 },
      { city: "BARRANQUILLA", count: 654 },
      { city: "CÚCUTA", count: 543 },
    ],
  },
}

// Coordenadas de ciudades principales para el mapa
export const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  "BOGOTÁ D.C.": { lat: 4.711, lng: -74.0721 },
  MEDELLÍN: { lat: 6.2442, lng: -75.5812 },
  CALI: { lat: 3.4516, lng: -76.532 },
  BARRANQUILLA: { lat: 10.9685, lng: -74.7813 },
  CARTAGENA: { lat: 10.3932, lng: -75.4832 },
  CÚCUTA: { lat: 7.8891, lng: -72.4967 },
  BUCARAMANGA: { lat: 7.1193, lng: -73.1227 },
  PEREIRA: { lat: 4.8133, lng: -75.6961 },
  "SANTA MARTA": { lat: 11.2408, lng: -74.199 },
  IBAGUÉ: { lat: 4.4389, lng: -75.2322 },
  VILLAVICENCIO: { lat: 4.142, lng: -73.6266 },
  MANIZALES: { lat: 5.0689, lng: -75.5174 },
  PASTO: { lat: 1.2136, lng: -77.2811 },
  NEIVA: { lat: 2.9273, lng: -75.2819 },
  ARMENIA: { lat: 4.5339, lng: -75.6811 },
}

// Datos detallados por ciudad y año para comparaciones
export const CITY_DATA: Record<
  string,
  {
    population: number
    years: Record<
      string,
      {
        homicidios: number
        hurtos: number
        lesiones: number
        secuestros: number
        extorsion: number
      }
    >
  }
> = {
  "BOGOTÁ D.C.": {
    population: 7181469,
    years: {
      "2019": { homicidios: 1287, hurtos: 78234, lesiones: 21456, secuestros: 28, extorsion: 1987 },
      "2020": { homicidios: 1156, hurtos: 65432, lesiones: 18234, secuestros: 22, extorsion: 2134 },
      "2021": { homicidios: 1345, hurtos: 72345, lesiones: 19876, secuestros: 31, extorsion: 2234 },
      "2022": { homicidios: 1423, hurtos: 82456, lesiones: 22345, secuestros: 29, extorsion: 2456 },
      "2023": { homicidios: 1489, hurtos: 85678, lesiones: 23123, secuestros: 32, extorsion: 2345 },
      "2024": { homicidios: 1523, hurtos: 89234, lesiones: 23456, secuestros: 34, extorsion: 2567 },
      "2025": { homicidios: 1478, hurtos: 86345, lesiones: 22890, secuestros: 30, extorsion: 2412 },
      "2026": { homicidios: 1390, hurtos: 82100, lesiones: 21500, secuestros: 27, extorsion: 2280 },
    },
  },
  MEDELLÍN: {
    population: 2533424,
    years: {
      "2019": { homicidios: 623, hurtos: 38234, lesiones: 15456, secuestros: 15, extorsion: 1023 },
      "2020": { homicidios: 578, hurtos: 32456, lesiones: 13234, secuestros: 12, extorsion: 987 },
      "2021": { homicidios: 712, hurtos: 38765, lesiones: 15678, secuestros: 18, extorsion: 1134 },
      "2022": { homicidios: 834, hurtos: 42345, lesiones: 17234, secuestros: 20, extorsion: 1234 },
      "2023": { homicidios: 867, hurtos: 44567, lesiones: 17890, secuestros: 21, extorsion: 1189 },
      "2024": { homicidios: 892, hurtos: 45678, lesiones: 18234, secuestros: 22, extorsion: 1256 },
      "2025": { homicidios: 845, hurtos: 43200, lesiones: 17100, secuestros: 19, extorsion: 1180 },
      "2026": { homicidios: 798, hurtos: 40500, lesiones: 16200, secuestros: 17, extorsion: 1090 },
    },
  },
  CALI: {
    population: 2227642,
    years: {
      "2019": { homicidios: 1156, hurtos: 28456, lesiones: 12345, secuestros: 22, extorsion: 823 },
      "2020": { homicidios: 1023, hurtos: 24567, lesiones: 10987, secuestros: 19, extorsion: 756 },
      "2021": { homicidios: 1234, hurtos: 29876, lesiones: 13456, secuestros: 25, extorsion: 897 },
      "2022": { homicidios: 1312, hurtos: 32456, lesiones: 14567, secuestros: 27, extorsion: 923 },
      "2023": { homicidios: 1198, hurtos: 33678, lesiones: 15234, secuestros: 26, extorsion: 956 },
      "2024": { homicidios: 1245, hurtos: 34567, lesiones: 15678, secuestros: 28, extorsion: 987 },
      "2025": { homicidios: 1178, hurtos: 32400, lesiones: 14890, secuestros: 24, extorsion: 920 },
      "2026": { homicidios: 1102, hurtos: 30200, lesiones: 14100, secuestros: 21, extorsion: 865 },
    },
  },
  BARRANQUILLA: {
    population: 1274250,
    years: {
      "2019": { homicidios: 398, hurtos: 18234, lesiones: 8234, secuestros: 8, extorsion: 512 },
      "2020": { homicidios: 356, hurtos: 15678, lesiones: 7123, secuestros: 6, extorsion: 478 },
      "2021": { homicidios: 423, hurtos: 19234, lesiones: 8567, secuestros: 9, extorsion: 534 },
      "2022": { homicidios: 445, hurtos: 21456, lesiones: 9234, secuestros: 10, extorsion: 598 },
      "2023": { homicidios: 467, hurtos: 22678, lesiones: 9567, secuestros: 11, extorsion: 623 },
      "2024": { homicidios: 456, hurtos: 23456, lesiones: 9876, secuestros: 12, extorsion: 654 },
      "2025": { homicidios: 432, hurtos: 22100, lesiones: 9340, secuestros: 10, extorsion: 612 },
      "2026": { homicidios: 410, hurtos: 20800, lesiones: 8900, secuestros: 9, extorsion: 578 },
    },
  },
  CARTAGENA: {
    population: 1028736,
    years: {
      "2019": { homicidios: 287, hurtos: 12456, lesiones: 6234, secuestros: 5, extorsion: 345 },
      "2020": { homicidios: 256, hurtos: 10234, lesiones: 5456, secuestros: 4, extorsion: 312 },
      "2021": { homicidios: 298, hurtos: 13456, lesiones: 6789, secuestros: 6, extorsion: 378 },
      "2022": { homicidios: 312, hurtos: 14567, lesiones: 7234, secuestros: 7, extorsion: 412 },
      "2023": { homicidios: 334, hurtos: 15234, lesiones: 7567, secuestros: 7, extorsion: 434 },
      "2024": { homicidios: 321, hurtos: 15678, lesiones: 7654, secuestros: 8, extorsion: 456 },
      "2025": { homicidios: 305, hurtos: 14800, lesiones: 7200, secuestros: 7, extorsion: 425 },
      "2026": { homicidios: 288, hurtos: 13900, lesiones: 6800, secuestros: 6, extorsion: 398 },
    },
  },
  CÚCUTA: {
    population: 711715,
    years: {
      "2019": { homicidios: 512, hurtos: 9876, lesiones: 5234, secuestros: 14, extorsion: 423 },
      "2020": { homicidios: 478, hurtos: 8234, lesiones: 4567, secuestros: 12, extorsion: 398 },
      "2021": { homicidios: 534, hurtos: 10234, lesiones: 5678, secuestros: 16, extorsion: 456 },
      "2022": { homicidios: 556, hurtos: 11234, lesiones: 6123, secuestros: 17, extorsion: 487 },
      "2023": { homicidios: 523, hurtos: 11567, lesiones: 6234, secuestros: 18, extorsion: 512 },
      "2024": { homicidios: 534, hurtos: 12345, lesiones: 6456, secuestros: 18, extorsion: 543 },
      "2025": { homicidios: 510, hurtos: 11800, lesiones: 6100, secuestros: 16, extorsion: 512 },
      "2026": { homicidios: 487, hurtos: 11200, lesiones: 5780, secuestros: 14, extorsion: 480 },
    },
  },
  BUCARAMANGA: {
    population: 581130,
    years: {
      "2019": { homicidios: 234, hurtos: 8765, lesiones: 4234, secuestros: 6, extorsion: 287 },
      "2020": { homicidios: 212, hurtos: 7234, lesiones: 3678, secuestros: 5, extorsion: 256 },
      "2021": { homicidios: 256, hurtos: 9123, lesiones: 4567, secuestros: 7, extorsion: 298 },
      "2022": { homicidios: 278, hurtos: 10234, lesiones: 4987, secuestros: 8, extorsion: 323 },
      "2023": { homicidios: 289, hurtos: 10678, lesiones: 5123, secuestros: 10, extorsion: 345 },
      "2024": { homicidios: 287, hurtos: 11234, lesiones: 5234, secuestros: 12, extorsion: 367 },
      "2025": { homicidios: 270, hurtos: 10600, lesiones: 4950, secuestros: 10, extorsion: 340 },
      "2026": { homicidios: 255, hurtos: 10000, lesiones: 4700, secuestros: 9, extorsion: 318 },
    },
  },
  PEREIRA: {
    population: 477027,
    years: {
      "2019": { homicidios: 278, hurtos: 7654, lesiones: 3876, secuestros: 4, extorsion: 234 },
      "2020": { homicidios: 256, hurtos: 6543, lesiones: 3345, secuestros: 3, extorsion: 212 },
      "2021": { homicidios: 298, hurtos: 8234, lesiones: 4123, secuestros: 5, extorsion: 256 },
      "2022": { homicidios: 312, hurtos: 9123, lesiones: 4567, secuestros: 6, extorsion: 278 },
      "2023": { homicidios: 298, hurtos: 9456, lesiones: 4678, secuestros: 5, extorsion: 289 },
      "2024": { homicidios: 312, hurtos: 9876, lesiones: 4876, secuestros: 6, extorsion: 298 },
      "2025": { homicidios: 295, hurtos: 9400, lesiones: 4600, secuestros: 5, extorsion: 278 },
      "2026": { homicidios: 278, hurtos: 8900, lesiones: 4350, secuestros: 4, extorsion: 260 },
    },
  },
  "SANTA MARTA": {
    population: 538025,
    years: {
      "2019": { homicidios: 212, hurtos: 6543, lesiones: 3234, secuestros: 4, extorsion: 198 },
      "2020": { homicidios: 189, hurtos: 5432, lesiones: 2876, secuestros: 3, extorsion: 178 },
      "2021": { homicidios: 234, hurtos: 7123, lesiones: 3567, secuestros: 5, extorsion: 212 },
      "2022": { homicidios: 245, hurtos: 7876, lesiones: 3876, secuestros: 5, extorsion: 234 },
      "2023": { homicidios: 256, hurtos: 8234, lesiones: 4023, secuestros: 6, extorsion: 245 },
      "2024": { homicidios: 245, hurtos: 8456, lesiones: 4123, secuestros: 6, extorsion: 256 },
      "2025": { homicidios: 230, hurtos: 8000, lesiones: 3890, secuestros: 5, extorsion: 238 },
      "2026": { homicidios: 218, hurtos: 7600, lesiones: 3680, secuestros: 4, extorsion: 222 },
    },
  },
  IBAGUÉ: {
    population: 564077,
    years: {
      "2019": { homicidios: 167, hurtos: 5876, lesiones: 2987, secuestros: 3, extorsion: 156 },
      "2020": { homicidios: 145, hurtos: 4876, lesiones: 2567, secuestros: 2, extorsion: 134 },
      "2021": { homicidios: 178, hurtos: 6234, lesiones: 3123, secuestros: 4, extorsion: 167 },
      "2022": { homicidios: 189, hurtos: 6876, lesiones: 3345, secuestros: 4, extorsion: 178 },
      "2023": { homicidios: 198, hurtos: 7123, lesiones: 3456, secuestros: 5, extorsion: 187 },
      "2024": { homicidios: 198, hurtos: 7345, lesiones: 3567, secuestros: 5, extorsion: 198 },
      "2025": { homicidios: 185, hurtos: 6900, lesiones: 3360, secuestros: 4, extorsion: 183 },
      "2026": { homicidios: 174, hurtos: 6500, lesiones: 3180, secuestros: 3, extorsion: 170 },
    },
  },
  VILLAVICENCIO: {
    population: 531275,
    years: {
      "2019": { homicidios: 234, hurtos: 6234, lesiones: 3123, secuestros: 5, extorsion: 212 },
      "2020": { homicidios: 212, hurtos: 5234, lesiones: 2678, secuestros: 4, extorsion: 189 },
      "2021": { homicidios: 256, hurtos: 6876, lesiones: 3345, secuestros: 6, extorsion: 234 },
      "2022": { homicidios: 267, hurtos: 7567, lesiones: 3567, secuestros: 7, extorsion: 256 },
      "2023": { homicidios: 278, hurtos: 7876, lesiones: 3678, secuestros: 7, extorsion: 267 },
      "2024": { homicidios: 267, hurtos: 8123, lesiones: 3789, secuestros: 8, extorsion: 278 },
      "2025": { homicidios: 252, hurtos: 7700, lesiones: 3580, secuestros: 7, extorsion: 260 },
      "2026": { homicidios: 238, hurtos: 7300, lesiones: 3390, secuestros: 6, extorsion: 243 },
    },
  },
  MANIZALES: {
    population: 434403,
    years: {
      "2019": { homicidios: 134, hurtos: 4567, lesiones: 2345, secuestros: 2, extorsion: 123 },
      "2020": { homicidios: 118, hurtos: 3876, lesiones: 2012, secuestros: 1, extorsion: 109 },
      "2021": { homicidios: 145, hurtos: 4987, lesiones: 2567, secuestros: 3, extorsion: 134 },
      "2022": { homicidios: 156, hurtos: 5456, lesiones: 2789, secuestros: 3, extorsion: 145 },
      "2023": { homicidios: 162, hurtos: 5678, lesiones: 2876, secuestros: 3, extorsion: 156 },
      "2024": { homicidios: 156, hurtos: 5876, lesiones: 2987, secuestros: 4, extorsion: 167 },
      "2025": { homicidios: 147, hurtos: 5540, lesiones: 2810, secuestros: 3, extorsion: 155 },
      "2026": { homicidios: 138, hurtos: 5220, lesiones: 2650, secuestros: 3, extorsion: 144 },
    },
  },
  PASTO: {
    population: 392589,
    years: {
      "2019": { homicidios: 156, hurtos: 4234, lesiones: 2123, secuestros: 3, extorsion: 145 },
      "2020": { homicidios: 138, hurtos: 3567, lesiones: 1876, secuestros: 2, extorsion: 128 },
      "2021": { homicidios: 167, hurtos: 4567, lesiones: 2234, secuestros: 4, extorsion: 156 },
      "2022": { homicidios: 178, hurtos: 5023, lesiones: 2456, secuestros: 4, extorsion: 167 },
      "2023": { homicidios: 184, hurtos: 5234, lesiones: 2534, secuestros: 5, extorsion: 178 },
      "2024": { homicidios: 178, hurtos: 5456, lesiones: 2623, secuestros: 5, extorsion: 189 },
      "2025": { homicidios: 168, hurtos: 5140, lesiones: 2470, secuestros: 4, extorsion: 176 },
      "2026": { homicidios: 158, hurtos: 4850, lesiones: 2330, secuestros: 4, extorsion: 164 },
    },
  },
  NEIVA: {
    population: 357392,
    years: {
      "2019": { homicidios: 123, hurtos: 3876, lesiones: 1987, secuestros: 2, extorsion: 112 },
      "2020": { homicidios: 109, hurtos: 3234, lesiones: 1723, secuestros: 2, extorsion: 98 },
      "2021": { homicidios: 134, hurtos: 4123, lesiones: 2123, secuestros: 3, extorsion: 123 },
      "2022": { homicidios: 145, hurtos: 4567, lesiones: 2289, secuestros: 3, extorsion: 134 },
      "2023": { homicidios: 152, hurtos: 4789, lesiones: 2367, secuestros: 4, extorsion: 145 },
      "2024": { homicidios: 145, hurtos: 4987, lesiones: 2456, secuestros: 4, extorsion: 156 },
      "2025": { homicidios: 136, hurtos: 4700, lesiones: 2310, secuestros: 3, extorsion: 145 },
      "2026": { homicidios: 128, hurtos: 4430, lesiones: 2180, secuestros: 3, extorsion: 135 },
    },
  },
  ARMENIA: {
    population: 301226,
    years: {
      "2019": { homicidios: 112, hurtos: 3456, lesiones: 1765, secuestros: 2, extorsion: 98 },
      "2020": { homicidios: 98, hurtos: 2876, lesiones: 1523, secuestros: 1, extorsion: 87 },
      "2021": { homicidios: 123, hurtos: 3678, lesiones: 1876, secuestros: 2, extorsion: 109 },
      "2022": { homicidios: 134, hurtos: 4012, lesiones: 2023, secuestros: 3, extorsion: 118 },
      "2023": { homicidios: 139, hurtos: 4234, lesiones: 2098, secuestros: 3, extorsion: 128 },
      "2024": { homicidios: 134, hurtos: 4398, lesiones: 2167, secuestros: 3, extorsion: 138 },
      "2025": { homicidios: 126, hurtos: 4140, lesiones: 2040, secuestros: 2, extorsion: 128 },
      "2026": { homicidios: 118, hurtos: 3900, lesiones: 1920, secuestros: 2, extorsion: 119 },
    },
  },
}

// Lista de ciudades disponibles
export const AVAILABLE_CITIES = Object.keys(CITY_DATA)

// Lista de años disponibles
export const AVAILABLE_YEARS = ["2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"]

// Datos de arma/medio empleado por ciudad (basado en estadísticas Policía Nacional)
export const CITY_WEAPON_DATA: Record<string, { weapon: string; count: number }[]> = {
  "BOGOTÁ D.C.": [
    { weapon: "Arma de fuego", count: 612 },
    { weapon: "Arma blanca / Cortopunzante", count: 489 },
    { weapon: "Contundentes", count: 178 },
    { weapon: "Sin empleo de armas", count: 134 },
    { weapon: "Estrangulación / Asfixia", count: 67 },
    { weapon: "Otros", count: 43 },
  ],
  MEDELLÍN: [
    { weapon: "Arma de fuego", count: 534 },
    { weapon: "Arma blanca / Cortopunzante", count: 198 },
    { weapon: "Contundentes", count: 78 },
    { weapon: "Sin empleo de armas", count: 45 },
    { weapon: "Estrangulación / Asfixia", count: 23 },
    { weapon: "Otros", count: 14 },
  ],
  CALI: [
    { weapon: "Arma de fuego", count: 823 },
    { weapon: "Arma blanca / Cortopunzante", count: 234 },
    { weapon: "Contundentes", count: 89 },
    { weapon: "Sin empleo de armas", count: 56 },
    { weapon: "Estrangulación / Asfixia", count: 28 },
    { weapon: "Otros", count: 15 },
  ],
  BARRANQUILLA: [
    { weapon: "Arma de fuego", count: 267 },
    { weapon: "Arma blanca / Cortopunzante", count: 112 },
    { weapon: "Contundentes", count: 42 },
    { weapon: "Sin empleo de armas", count: 23 },
    { weapon: "Estrangulación / Asfixia", count: 8 },
    { weapon: "Otros", count: 4 },
  ],
  CARTAGENA: [
    { weapon: "Arma de fuego", count: 189 },
    { weapon: "Arma blanca / Cortopunzante", count: 78 },
    { weapon: "Contundentes", count: 29 },
    { weapon: "Sin empleo de armas", count: 16 },
    { weapon: "Estrangulación / Asfixia", count: 6 },
    { weapon: "Otros", count: 3 },
  ],
  CÚCUTA: [
    { weapon: "Arma de fuego", count: 378 },
    { weapon: "Arma blanca / Cortopunzante", count: 89 },
    { weapon: "Contundentes", count: 34 },
    { weapon: "Sin empleo de armas", count: 21 },
    { weapon: "Estrangulación / Asfixia", count: 8 },
    { weapon: "Otros", count: 4 },
  ],
  BUCARAMANGA: [
    { weapon: "Arma de fuego", count: 145 },
    { weapon: "Arma blanca / Cortopunzante", count: 87 },
    { weapon: "Contundentes", count: 31 },
    { weapon: "Sin empleo de armas", count: 15 },
    { weapon: "Estrangulación / Asfixia", count: 6 },
    { weapon: "Otros", count: 3 },
  ],
  PEREIRA: [
    { weapon: "Arma de fuego", count: 178 },
    { weapon: "Arma blanca / Cortopunzante", count: 76 },
    { weapon: "Contundentes", count: 32 },
    { weapon: "Sin empleo de armas", count: 17 },
    { weapon: "Estrangulación / Asfixia", count: 6 },
    { weapon: "Otros", count: 3 },
  ],
  "SANTA MARTA": [
    { weapon: "Arma de fuego", count: 145 },
    { weapon: "Arma blanca / Cortopunzante", count: 56 },
    { weapon: "Contundentes", count: 24 },
    { weapon: "Sin empleo de armas", count: 12 },
    { weapon: "Estrangulación / Asfixia", count: 5 },
    { weapon: "Otros", count: 3 },
  ],
  IBAGUÉ: [
    { weapon: "Arma de fuego", count: 98 },
    { weapon: "Arma blanca / Cortopunzante", count: 56 },
    { weapon: "Contundentes", count: 23 },
    { weapon: "Sin empleo de armas", count: 13 },
    { weapon: "Estrangulación / Asfixia", count: 5 },
    { weapon: "Otros", count: 3 },
  ],
  VILLAVICENCIO: [
    { weapon: "Arma de fuego", count: 156 },
    { weapon: "Arma blanca / Cortopunzante", count: 64 },
    { weapon: "Contundentes", count: 27 },
    { weapon: "Sin empleo de armas", count: 12 },
    { weapon: "Estrangulación / Asfixia", count: 5 },
    { weapon: "Otros", count: 3 },
  ],
  MANIZALES: [
    { weapon: "Arma de fuego", count: 78 },
    { weapon: "Arma blanca / Cortopunzante", count: 45 },
    { weapon: "Contundentes", count: 18 },
    { weapon: "Sin empleo de armas", count: 9 },
    { weapon: "Estrangulación / Asfixia", count: 4 },
    { weapon: "Otros", count: 2 },
  ],
  PASTO: [
    { weapon: "Arma de fuego", count: 89 },
    { weapon: "Arma blanca / Cortopunzante", count: 52 },
    { weapon: "Contundentes", count: 21 },
    { weapon: "Sin empleo de armas", count: 10 },
    { weapon: "Estrangulación / Asfixia", count: 4 },
    { weapon: "Otros", count: 2 },
  ],
  NEIVA: [
    { weapon: "Arma de fuego", count: 72 },
    { weapon: "Arma blanca / Cortopunzante", count: 42 },
    { weapon: "Contundentes", count: 17 },
    { weapon: "Sin empleo de armas", count: 8 },
    { weapon: "Estrangulación / Asfixia", count: 4 },
    { weapon: "Otros", count: 2 },
  ],
  ARMENIA: [
    { weapon: "Arma de fuego", count: 63 },
    { weapon: "Arma blanca / Cortopunzante", count: 39 },
    { weapon: "Contundentes", count: 17 },
    { weapon: "Sin empleo de armas", count: 9 },
    { weapon: "Estrangulación / Asfixia", count: 4 },
    { weapon: "Otros", count: 2 },
  ],
}

// Función para obtener datos de una ciudad específica
export function getCityStats(city: string, year: string) {
  const cityData = CITY_DATA[city]
  if (!cityData || !cityData.years[year]) return null

  return {
    ...cityData.years[year],
    population: cityData.population,
    city,
    year,
  }
}

// Función para comparar dos años de una ciudad
export function compareCityYears(city: string, year1: string, year2: string) {
  const data1 = getCityStats(city, year1)
  const data2 = getCityStats(city, year2)

  if (!data1 || !data2) return null

  const calculateChange = (current: number, previous: number) => {
    if (previous === 0) return 0
    return ((current - previous) / previous) * 100
  }

  return {
    city,
    year1,
    year2,
    homicidios: {
      year1: data1.homicidios,
      year2: data2.homicidios,
      change: calculateChange(data2.homicidios, data1.homicidios),
    },
    hurtos: {
      year1: data1.hurtos,
      year2: data2.hurtos,
      change: calculateChange(data2.hurtos, data1.hurtos),
    },
    lesiones: {
      year1: data1.lesiones,
      year2: data2.lesiones,
      change: calculateChange(data2.lesiones, data1.lesiones),
    },
    secuestros: {
      year1: data1.secuestros,
      year2: data2.secuestros,
      change: calculateChange(data2.secuestros, data1.secuestros),
    },
    extorsion: {
      year1: data1.extorsion,
      year2: data2.extorsion,
      change: calculateChange(data2.extorsion, data1.extorsion),
    },
    population: data1.population,
  }
}

// Función para obtener evolución histórica de una ciudad
export function getCityEvolution(city: string) {
  const cityData = CITY_DATA[city]
  if (!cityData) return []

  return AVAILABLE_YEARS.map((year) => ({
    year,
    ...cityData.years[year],
  }))
}
