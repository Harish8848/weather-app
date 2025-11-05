"use client"

import type React from "react"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Search, MapPin, Droplets, Wind, Eye, Gauge, Sun, Cloud, CloudRain, CloudSnow, Thermometer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { LanguageToggle } from "@/components/language-toggle"

interface WeatherData {
  location: string
  country: string
  temperature: number
  condition: string
  description: string
  humidity: number
  windSpeed: number
  visibility: number
  pressure: number
  uvIndex: number
  feelsLike: number
  icon: string
  forecast: ForecastDay[]
}

interface ForecastDay {
  date: string
  day: string
  high: number
  low: number
  condition: string
  description: string
  icon: string
  humidity: number
  windSpeed: number
}

const WeatherIcon = ({ iconCode, condition, size = 48 }: { iconCode?: string; condition: string; size?: number }) => {
  const [imageError, setImageError] = useState(false)
  const iconProps = { size, className: "text-blue-500" }

  // Function to get fallback Lucide icon
  const getFallbackIcon = () => {
    const conditionLower = condition.toLowerCase()

    if (conditionLower.includes("sunny") || conditionLower.includes("clear")) {
      return <Sun {...iconProps} className="text-yellow-500" />
    } else if (conditionLower.includes("partly cloudy") || conditionLower.includes("partly")) {
      return <Cloud {...iconProps} className="text-gray-400" />
    } else if (conditionLower.includes("cloudy") || conditionLower.includes("overcast")) {
      return <Cloud {...iconProps} className="text-gray-500" />
    } else if (
      conditionLower.includes("rain") ||
      conditionLower.includes("drizzle") ||
      conditionLower.includes("shower")
    ) {
      return <CloudRain {...iconProps} className="text-blue-600" />
    } else if (conditionLower.includes("snow") || conditionLower.includes("blizzard")) {
      return <CloudSnow {...iconProps} className="text-blue-300" />
    } else {
      return <Sun {...iconProps} />
    }
  }

  // If we have an icon code from the API and no image error, try to use WeatherAPI icons
  if (iconCode && !imageError) {
    // WeatherAPI.com provides full URLs for icons
    const iconUrl = iconCode.startsWith("http") ? iconCode : `https:${iconCode}`

    return (
      <img
        src={iconUrl || "/placeholder.svg"}
        alt={condition}
        width={size}
        height={size}
        className="object-contain"
        onError={() => setImageError(true)}
        crossOrigin="anonymous"
      />
    )
  }

  // Fallback to Lucide icons
  return getFallbackIcon()
}

export default function WeatherApp() {
  const t = useTranslations()
  const [searchQuery, setSearchQuery] = useState("")
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const fetchWeatherData = async (cityName: string): Promise<WeatherData> => {
    const API_KEY = process.env.NEXT_PUBLIC_WEATHERAPI_KEY 

  
    try {
      // Fetch current weather and 5-day forecast in one call
      const response = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(cityName)}&days=5&aqi=no&alerts=no`,
      )

      if (!response.ok) {
        if (response.status === 400) {
          throw new Error(t("search.error.cityNotFound"))
        } else if (response.status === 401 || response.status === 403) {
          throw new Error(t("search.error.invalidApiKey"))
        } else {
          throw new Error(t("search.error.networkError"))
        }
      }

      const data = await response.json()

      // Process forecast data
      const dailyForecasts: ForecastDay[] = data.forecast.forecastday.map((day: any, index: number) => {
        const date = new Date(day.date)
        const dayName =
          index === 0 ? t("weather.forecast.today") : index === 1 ? t("weather.forecast.tomorrow") : date.toLocaleDateString("en-US", { weekday: "long" })

        return {
          date: day.date,
          day: dayName,
          high: Math.round(day.day.maxtemp_f),
          low: Math.round(day.day.mintemp_f),
          condition: day.day.condition.text,
          description: day.day.condition.text,
          icon: day.day.condition.icon,
          humidity: day.day.avghumidity,
          windSpeed: Math.round(day.day.maxwind_mph),
        }
      })

      return {
        location: data.location.name,
        country: data.location.country,
        temperature: Math.round(data.current.temp_f),
        condition: data.current.condition.text,
        description: data.current.condition.text,
        humidity: data.current.humidity,
        windSpeed: Math.round(data.current.wind_mph),
        visibility: Math.round(data.current.vis_miles),
        pressure: Math.round(data.current.pressure_in * 100) / 100,
        uvIndex: Math.round(data.current.uv),
        feelsLike: Math.round(data.current.feelslike_f),
        icon: data.current.condition.icon,
        forecast: dailyForecasts,
      }
    } catch (error) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error(t("search.error.networkError"))
    }
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setLoading(true)
    setError("")

    try {
      const data = await fetchWeatherData(searchQuery.trim())
      setWeatherData(data)
      setError("")
    } catch (err) {
      setError(err instanceof Error ? err.message : t("search.error.unexpectedError"))
      setWeatherData(null)
    } finally {
      setLoading(false)
    }
  }

  const getUVIndexColor = (uvIndex: number) => {
    if (uvIndex <= 2) return "bg-green-500"
    if (uvIndex <= 5) return "bg-yellow-500"
    if (uvIndex <= 7) return "bg-orange-500"
    if (uvIndex <= 10) return "bg-red-500"
    return "bg-purple-500"
  }

  const getUVIndexLabel = (uvIndex: number) => {
    if (uvIndex <= 2) return t("weather.current.uvLevels.low")
    if (uvIndex <= 5) return t("weather.current.uvLevels.moderate")
    if (uvIndex <= 7) return t("weather.current.uvLevels.high")
    if (uvIndex <= 10) return t("weather.current.uvLevels.veryHigh")
    return t("weather.current.uvLevels.extreme")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <LanguageToggle />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">{t("app.title")}</h1>
          <p className="text-blue-100">{t("app.description")}</p>
        </div>

        {/* Search Form */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder={t("search.placeholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? t("search.loading") : t("search.button")}
              </Button>
            </form>
            {error && (
              <Alert className="mt-4" variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {weatherData && (
          <div className="space-y-6">
            {/* Current Weather */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  {weatherData.location}, {weatherData.country}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center gap-4">
                    <WeatherIcon iconCode={weatherData.icon} condition={weatherData.condition} size={80} />
                    <div>
                      <div className="text-4xl font-bold">{weatherData.temperature}°F</div>
                      <div className="text-lg text-gray-600 capitalize">{weatherData.description}</div>
                      <div className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                        <Thermometer className="h-3 w-3" />
                        {t("weather.current.feelsLike")} {weatherData.feelsLike}{t("units.temperature")}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <Droplets className="h-4 w-4 text-blue-500" />
                      <div>
                        <div className="text-sm text-gray-500">{t("weather.current.humidity")}</div>
                        <div className="font-semibold">{weatherData.humidity}%</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wind className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-500">{t("weather.current.windSpeed")}</div>
                        <div className="font-semibold">{weatherData.windSpeed} {t("units.windSpeed")}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-500">{t("weather.current.visibility")}</div>
                        <div className="font-semibold">{weatherData.visibility} {t("units.visibility")}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Gauge className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-500">{t("weather.current.pressure")}</div>
                        <div className="font-semibold">{weatherData.pressure.toFixed(2)} {t("units.pressure")}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {weatherData.uvIndex > 0 && (
                  <div className="mt-4 flex items-center gap-2">
                    <Sun className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm text-gray-500">{t("weather.current.uvIndex")}:</span>
                    <Badge className={`${getUVIndexColor(weatherData.uvIndex)} text-white`}>
                      {weatherData.uvIndex} - {getUVIndexLabel(weatherData.uvIndex)}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 5-Day Forecast */}
            <Card>
              <CardHeader>
                <CardTitle>{t("weather.forecast.title")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {weatherData.forecast.map((day, index) => (
                    <div
                      key={index}
                      className="text-center p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <div className="font-semibold text-sm mb-2">{day.day}</div>
                      <div className="flex justify-center mb-2">
                        <WeatherIcon iconCode={day.icon} condition={day.condition} size={40} />
                      </div>
                      <div className="text-xs text-gray-600 mb-2 capitalize">{day.description}</div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-semibold">{day.high}°</span>
                        <span className="text-gray-500">{day.low}°</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        <div className="flex items-center justify-center gap-1">
                          <Droplets className="h-3 w-3" />
                          {day.humidity}% {t("weather.forecast.humidity")}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {!weatherData && !loading && (
          <Card>
            <CardContent className="p-12 text-center">
              <WeatherIcon condition="sunny" size={64} />
              <h3 className="text-xl font-semibold mt-4 mb-2">{t("weather.welcome.title")}</h3>
              <p className="text-gray-600">{t("weather.welcome.description")}</p>
              <p className="text-sm text-gray-500 mt-2">{t("weather.welcome.poweredBy")}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
