"use client"
import { Card } from "@/components/ui/card";
import { useState, useEffect } from "react";
import {
    Sun,
    Droplet,
    Wind,
    Thermometer,
    CloudRain,
} from "lucide-react";

interface WeatherData {
    date: string;
    windSpeed: number;
    temperature: number;
    humidity: number;
    precipitation: number;
}

interface WeatherForecastCardsProps {
    days?: number; // Number of days to display, default 30
}

export function WeatherForecastCards({ days = 35 }: WeatherForecastCardsProps) {
    const [weatherData, setWeatherData] = useState<WeatherData[] | null>(null);
    const [loading, setLoading] = useState(false);

    // Fetch weather forecast data
    const fetchWeatherForecast = async () => {
        setLoading(true);
        try {
            const url = "https://ensemble-api.open-meteo.com/v1/ensemble?latitude=-6.1818&longitude=106.8223&daily=temperature_2m_mean,wind_speed_10m_mean,precipitation_sum,relative_humidity_2m_mean&models=gfs_seamless&timezone=Asia%2FBangkok&forecast_days=35";
            const response = await fetch(url);
            const data = await response.json();

            // Transform data similar to pandas DataFrame
            const forecastData: WeatherData[] = data.daily.time.map((date: string, index: number) => ({
                date: date,
                windSpeed: data.daily.wind_speed_10m_mean[index],
                temperature: data.daily.temperature_2m_mean[index],
                humidity: data.daily.relative_humidity_2m_mean[index],
                precipitation: data.daily.precipitation_sum[index],
            }));

            setWeatherData(forecastData);
        } catch (error) {
            console.error('Error fetching weather data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWeatherForecast();
    }, []);

    // Format date for display
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];

        return {
            dayName: dayNames[date.getDay()],
            date: `${date.getDate()} ${months[date.getMonth()]}`
        };
    };

    // Get weather icon based on precipitation and temperature
    const getWeatherIcon = (precipitation: number, temperature: number) => {
        if (precipitation > 5) {
            return <CloudRain className="w-8 h-8 text-blue-500" />;
        } else if (precipitation > 0) {
            return <Droplet className="w-8 h-8 text-blue-400" />;
        } else {
            return <Sun className="w-8 h-8 text-yellow-500" />;
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="text-lg text-gray-600">Memuat data peramalan cuaca...</div>
            </div>
        );
    }

    if (!weatherData) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="text-lg text-gray-600">Gagal memuat data peramalan cuaca</div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {weatherData.slice(0, days).map((day, index) => {
                const { dayName, date } = formatDate(day.date);
                return (
                    <Card key={index} className="p-5 bg-gray-50 border-0 shadow-none rounded-xl">
                        <div className="text-center mb-4">
                            <div className="text-base font-medium text-gray-700">{dayName}</div>
                            <div className="text-sm text-gray-500">{date}</div>
                        </div>

                        <div className="flex justify-center mb-4">
                            {getWeatherIcon(day.precipitation, day.temperature)}
                        </div>

                        <div className="space-y-3">
                            {/* Temperature */}
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <Thermometer className="w-4 h-4 text-red-500" />
                                    <span className="text-gray-600">Suhu</span>
                                </div>
                                <span className="font-semibold text-red-600">
                                    {day.temperature ? `${Math.round(day.temperature)}°C` : 'N/A'}
                                </span>
                            </div>

                            {/* Wind Speed */}
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <Wind className="w-4 h-4 text-blue-500" />
                                    <span className="text-gray-600">Angin</span>
                                </div>
                                <span className="font-semibold text-blue-600">
                                    {day.windSpeed ? `${Math.round(day.windSpeed)} km/h` : 'N/A'}
                                </span>
                            </div>

                            {/* Humidity */}
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <Droplet className="w-4 h-4 text-cyan-500" />
                                    <span className="text-gray-600">Kelembapan</span>
                                </div>
                                <span className="font-semibold text-cyan-600">
                                    {day.humidity ? `${Math.round(day.humidity)}%` : 'N/A'}
                                </span>
                            </div>

                            {/* Precipitation */}
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <CloudRain className="w-4 h-4 text-indigo-500" />
                                    <span className="text-gray-600">Hujan</span>
                                </div>
                                <span className="font-semibold text-indigo-600">
                                    {day.precipitation !== null ? `${day.precipitation.toFixed(1)} mm` : 'N/A'}
                                </span>
                            </div>
                        </div>
                    </Card>
                );
            })}
        </div>
    );
}