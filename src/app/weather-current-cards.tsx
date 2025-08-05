"use client"
import { Card } from "@/components/ui/card";
import {
    Sun,
    Droplet,
    Flag,
    Gauge,
    AlertTriangle,
    Eye,
    Cloud,
    CloudRain,
    CloudSnow,
    Zap,
    CloudDrizzle,
} from "lucide-react";
import { useEffect, useState } from "react";

interface OpenMeteoResponse {
    latitude: number;
    longitude: number;
    current_units: {
        time: string;
        temperature_2m: string;
        relative_humidity_2m: string;
        apparent_temperature: string;
        precipitation: string;
        weather_code: string;
        cloud_cover: string;
        surface_pressure: string;
        wind_speed_10m: string;
        wind_direction_10m: string;
    };
    current: {
        time: string;
        temperature_2m: number;
        relative_humidity_2m: number;
        apparent_temperature: number;
        precipitation: number;
        weather_code: number;
        cloud_cover: number;
        surface_pressure: number;
        wind_speed_10m: number;
        wind_direction_10m: number;
    };
    hourly_units: {
        time: string;
        weather_code: string;
    };
    hourly: {
        time: string[];
        weather_code: number[];
    };
    daily_units: {
        time: string;
        weather_code: string;
    };
    daily: {
        time: string[];
        weather_code: number[];
    };
}

interface AirQualityResponse {
    latitude: number;
    longitude: number;
    current: {
        time: string;
        pm2_5: number;
    };
    hourly: {
        time: string[];
        pm2_5: number[];
    };
}

interface PM25Data {
    current: number;
    status: string;
    statusColor: string;
    forecast: {
        time: string;
        value: number;
        color: string;
        iconColor: string;
    }[];
}

interface CurrentConditionsProps {
    pm25Data?: PM25Data;
}

export function CurrentConditions({ pm25Data }: CurrentConditionsProps) {
    const [weatherData, setWeatherData] = useState<OpenMeteoResponse | null>(null);
    const [airQualityData, setAirQualityData] = useState<AirQualityResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch weather data with hourly weather codes
                const weatherResponse = await fetch(
                    'https://api.open-meteo.com/v1/forecast?latitude=-6.1818&longitude=106.8223&daily=weather_code&hourly=weather_code&models=gfs_seamless&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,surface_pressure&timezone=Asia%2FBangkok&forecast_days=1'
                );

                // Fetch air quality data
                const airQualityResponse = await fetch(
                    'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=-6.1818&longitude=106.8223&hourly=pm2_5&current=pm2_5&timezone=Asia%2FBangkok&forecast_days=1'
                );

                if (!weatherResponse.ok || !airQualityResponse.ok) {
                    throw new Error('Failed to fetch data');
                }

                const weatherData = await weatherResponse.json();
                const airQualityData = await airQualityResponse.json();

                setWeatherData(weatherData);
                setAirQualityData(airQualityData);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unknown error');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Function to get AQI status and color based on US AQI values
    const getAQIStatus = (aqi: number) => {
        if (aqi <= 50) {
            return { status: "Baik", color: "green" };
        } else if (aqi <= 100) {
            return { status: "Sedang", color: "yellow" };
        } else if (aqi <= 150) {
            return { status: "Tidak Sehat", color: "orange" };
        } else if (aqi <= 200) {
            return { status: "Tidak Sehat", color: "red" };
        } else if (aqi <= 300) {
            return { status: "Sangat Tidak Sehat", color: "purple" };
        } else {
            return { status: "Berbahaya", color: "maroon" };
        }
    };

    // Function to get next 3 hours forecast for PM2.5
    const getNext3HoursForecast = (airQualityData: AirQualityResponse) => {
        if (!airQualityData) return [];

        const currentTime = new Date(airQualityData.current.time);
        const currentHour = currentTime.getHours();

        const forecast = [];
        for (let i = 1; i <= 3; i++) {
            const nextHour = (currentHour + i) % 24;
            const nextHourIndex = airQualityData.hourly.time.findIndex(time => {
                const timeHour = new Date(time).getHours();
                return timeHour === nextHour;
            });

            if (nextHourIndex !== -1) {
                const aqiValue = airQualityData.hourly.pm2_5[nextHourIndex];
                const { color } = getAQIStatus(aqiValue);

                forecast.push({
                    time: `${String(nextHour).padStart(2, '0')}:00`,
                    value: aqiValue,
                    color: color,
                    iconColor: `text-${color}-500`
                });
            }
        }

        return forecast;
    };

    // Function to get next 3 hours weather forecast
    const getNext3HoursWeatherForecast = (weatherData: OpenMeteoResponse) => {
        if (!weatherData || !weatherData.hourly) return [];

        const currentTime = new Date(weatherData.current.time);
        const currentHour = currentTime.getHours();

        const forecast = [];
        for (let i = 1; i <= 3; i++) {
            const nextHour = (currentHour + i) % 24;
            const nextHourIndex = weatherData.hourly.time.findIndex(time => {
                const timeHour = new Date(time).getHours();
                return timeHour === nextHour;
            });

            if (nextHourIndex !== -1) {
                const weatherCode = weatherData.hourly.weather_code[nextHourIndex];

                forecast.push({
                    time: `${String(nextHour).padStart(2, '0')}:00`,
                    weatherCode: weatherCode,
                    description: getWeatherDescription(weatherCode)
                });
            }
        }

        return forecast;
    };

    const getSmallWeatherIcon = (code: number) => {
        if (code === 0) return <Sun className="w-5 h-5 text-yellow-500" />;
        if ([1, 2].includes(code)) return <Sun className="w-5 h-5 text-yellow-400" />;
        if (code === 3) return <Cloud className="w-5 h-5 text-gray-500" />;
        if ([45, 48].includes(code)) return <Cloud className="w-5 h-5 text-gray-400" />;
        if ([51, 53, 55, 56, 57].includes(code)) return <CloudDrizzle className="w-5 h-5 text-blue-400" />;
        if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return <CloudRain className="w-5 h-5 text-blue-500" />;
        if ([71, 73, 75, 77, 85, 86].includes(code)) return <CloudSnow className="w-5 h-5 text-blue-300" />;
        if ([95, 96, 99].includes(code)) return <Zap className="w-5 h-5 text-purple-500" />;
        return <Sun className="w-5 h-5 text-yellow-500" />;
    };

    const getWeatherDescription = (code: number): string => {
        const weatherCodes: { [key: number]: string } = {
            0: "Langit Cerah",
            1: "Sebagian Cerah",
            2: "Berawan Sebagian",
            3: "Berawan",
            45: "Berkabut",
            48: "Berkabut Tebal",
            51: "Gerimis Ringan",
            53: "Gerimis Sedang",
            55: "Gerimis Lebat",
            56: "Gerimis Beku Ringan",
            57: "Gerimis Beku Lebat",
            61: "Hujan Ringan",
            63: "Hujan Sedang",
            65: "Hujan Lebat",
            66: "Hujan Beku Ringan",
            67: "Hujan Beku Lebat",
            71: "Salju Ringan",
            73: "Salju Sedang",
            75: "Salju Lebat",
            77: "Butir Salju",
            80: "Hujan Rintik Ringan",
            81: "Hujan Rintik Sedang",
            82: "Hujan Rintik Lebat",
            85: "Salju Rintik Ringan",
            86: "Salju Rintik Lebat",
            95: "Badai Petir Ringan",
            96: "Badai Petir dengan Hujan Es Ringan",
            99: "Badai Petir dengan Hujan Es Lebat"
        };
        return weatherCodes[code] || "Tidak Diketahui";
    };

    const getWeatherIcon = (code: number) => {
        if (code === 0) return <Sun className="w-20 h-20 text-yellow-500" />;
        if ([1, 2].includes(code)) return <Sun className="w-20 h-20 text-yellow-400" />;
        if (code === 3) return <Cloud className="w-20 h-20 text-gray-500" />;
        if ([45, 48].includes(code)) return <Cloud className="w-20 h-20 text-gray-400" />;
        if ([51, 53, 55, 56, 57].includes(code)) return <CloudDrizzle className="w-20 h-20 text-blue-400" />;
        if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return <CloudRain className="w-20 h-20 text-blue-500" />;
        if ([71, 73, 75, 77, 85, 86].includes(code)) return <CloudSnow className="w-20 h-20 text-blue-300" />;
        if ([95, 96, 99].includes(code)) return <Zap className="w-20 h-20 text-purple-500" />;
        return <Sun className="w-20 h-20 text-yellow-500" />;
    };

    const getHumidityStatus = (humidity: number): string => {
        if (humidity < 30) return "Kering";
        if (humidity < 50) return "Normal";
        if (humidity < 70) return "Agak Lembap";
        return "Lembap";
    };

    const getPressureStatus = (pressure: number): string => {
        if (pressure < 1000) return "Rendah";
        if (pressure < 1020) return "Stabil";
        return "Tinggi";
    };

    const getCloudCoverStatus = (cloudCover: number): string => {
        if (cloudCover < 25) return "Cerah";
        if (cloudCover < 50) return "Berawan Sebagian";
        if (cloudCover < 75) return "Berawan";
        return "Mendung";
    };

    const getWindDirection = (degrees: number): string => {
        const directions = [
            "Utara", "Timur Laut", "Timur", "Tenggara", "Selatan", "Barat Daya", "Barat", "Barat Laut"
        ];
        const index = Math.round(degrees / 45) % 8;
        return directions[index];
    };

    const getWindStatus = (windSpeed: number): string => {
        if (windSpeed < 10) return "Tenang";
        if (windSpeed < 20) return "Sepoi";
        if (windSpeed < 30) return "Normal";
        return "Kencang";
    };

    const getStatusStyle = (color: string) => {
        const styles = {
            red: "bg-red-100 text-red-800",
            orange: "bg-orange-100 text-orange-800",
            yellow: "bg-yellow-100 text-yellow-800",
            green: "bg-green-100 text-green-800",
            purple: "bg-purple-100 text-purple-800",
            maroon: "bg-red-200 text-red-900",
        };
        return styles[color as keyof typeof styles] || styles.red;
    };

    const getValueColor = (color: string) => {
        const colors = {
            red: "text-red-600",
            orange: "text-orange-600",
            yellow: "text-yellow-600",
            green: "text-green-600",
            purple: "text-purple-600",
            maroon: "text-red-800",
        };
        return colors[color as keyof typeof colors] || colors.red;
    };

    if (loading) {
        return (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="col-span-3 flex items-center justify-center p-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                    <span className="ml-4 text-lg">Memuat data cuaca dan kualitas udara...</span>
                </div>
            </div>
        );
    }

    if (error || !weatherData || !airQualityData) {
        return (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="col-span-3 flex items-center justify-center p-8">
                    <div className="text-red-500 text-lg">
                        Gagal memuat data: {error || 'Data tidak tersedia'}
                    </div>
                </div>
            </div>
        );
    }

    const { current } = weatherData;
    const currentAQI = airQualityData.current.pm2_5;
    const aqiStatus = getAQIStatus(currentAQI);
    const next3HoursForecast = getNext3HoursForecast(airQualityData);
    const next3HoursWeatherForecast = getNext3HoursWeatherForecast(weatherData);

    const weatherMetrics = [
        {
            icon: <Flag className="text-blue-500 w-8 h-8" />,
            label: "Angin",
            value: `${current.wind_speed_10m.toFixed(1)} km/h`,
            caption: `arah ${getWindDirection(current.wind_direction_10m)}`
        },
        {
            icon: <Cloud className="text-gray-500 w-8 h-8" />,
            label: "Tutupan Awan",
            value: `${current.cloud_cover}%`,
            caption: getCloudCoverStatus(current.cloud_cover)
        },
        {
            icon: <Gauge className="text-gray-500 w-8 h-8" />,
            label: "Tekanan Udara",
            value: `${current.surface_pressure ? current.surface_pressure.toFixed(1) + ' hPa' : 'N/A'}`,
            caption: current.surface_pressure ? getPressureStatus(current.surface_pressure) : 'N/A'
        },
        {
            icon: <Droplet className="text-blue-400 w-8 h-8" />,
            label: "Kelembapan",
            value: `${current.relative_humidity_2m}%`,
            caption: getHumidityStatus(current.relative_humidity_2m)
        }
    ];

    return (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* === Kiri: PM2.5 === */}
            <Card className="p-8 gap-6 flex flex-col items-center justify-center border-2 shadow-none bg-gray-50 space-y-4 rounded-xl">
                <div className="flex items-center gap-6">
                    <AlertTriangle className={`w-20 h-20 ${getValueColor(aqiStatus.color)}`} />
                    <div>
                        <div className="text-lg text-muted-foreground mb-1">Air Quality Index PM2.5</div>
                        <div className={`text-5xl font-bold ${getValueColor(aqiStatus.color)}`}>
                            {currentAQI}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-center">
                    <div className={`flex items-center gap-3 rounded-lg px-5 py-3 text-lg font-medium w-fit ${getStatusStyle(aqiStatus.color)}`}>
                        Polusi Hari ini : {aqiStatus.status}
                    </div>
                </div>

                {/* Peramalan PM2.5 3 jam kedepan */}
                <div className="mt-6 w-full">
                    <div className="text-lg font-medium text-gray-700 mb-4">Kondisi Kedepan</div>
                    <div className="space-y-2">
                        {next3HoursForecast.map((item, index) => {
                            const hourStatus = getAQIStatus(item.value);
                            return (
                                <div key={index} className="flex items-center justify-between text-base">
                                    <span className="text-gray-600 font-medium">Pukul {item.time}</span>
                                    <div className="flex items-center gap-2">
                                        <AlertTriangle className={`w-5 h-5 ${getValueColor(hourStatus.color)}`} />
                                        <span className={`font-semibold text-lg ${getValueColor(hourStatus.color)}`}>
                                            {item.value}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </Card>

            {/* === Tengah: 4 Card Kecil (2x2) === */}
            <div className="grid grid-cols-2 gap-6 auto-rows-fr">
                {weatherMetrics.map((item, idx) => (
                    <Card key={idx} className="h-full flex gap-4 items-center p-6 border-0 shadow-none bg-gray-50 rounded-xl">
                        <div>{item.icon}</div>
                        <div className="flex flex-col text-left">
                            <span className="text-base text-muted-foreground">{item.label}</span>
                            <span className="text-xl font-semibold mt-1">{item.value}</span>
                            <span className="text-sm text-gray-400 italic mt-1">{item.caption}</span>
                        </div>
                    </Card>
                ))}
            </div>

            {/* === Kanan: Cuaca === */}
            <Card className="p-8 gap-6 flex flex-col items-center justify-center border-0 shadow-none bg-gray-50 space-y-4 rounded-xl">
                {/* Icon cuaca dan info suhu dalam satu baris */}
                <div className="flex items-center gap-6">
                    {getWeatherIcon(current.weather_code)}
                    <div className="flex flex-col">
                        <div className="text-lg text-muted-foreground mb-1">
                            {getWeatherDescription(current.weather_code)}
                        </div>
                        <div className="text-5xl font-bold">{current.temperature_2m.toFixed(1)}°C</div>
                    </div>
                </div>

                {/* Info hujan hari ini */}
                <div className="flex items-center gap-3 rounded-lg bg-blue-100 px-5 py-3 text-blue-700 text-lg font-medium w-fit">
                    <Droplet className="w-6 h-6" />
                    <span>Curah Hujan: <span className="font-semibold">{current.precipitation.toFixed(1)} mm</span></span>
                </div>

                {/* Forecast 3 jam kedepan */}
                <div className="mt-6 w-full">
                    <div className="text-lg font-medium text-gray-700 mb-4">Kondisi Kedepan</div>
                    <div className="space-y-2">
                        {next3HoursWeatherForecast.map((item, index) => (
                            <div key={index} className="flex items-center justify-between text-base">
                                <span className="text-gray-600 font-medium">
                                    Pukul {item.time}
                                </span>
                                <div className="flex items-center gap-2">
                                    {getSmallWeatherIcon(item.weatherCode)}
                                    <span className="font-semibold text-lg text-gray-700">
                                        {item.description}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </Card>
        </div>
    );
}