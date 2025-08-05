"use client"

import { TrendingUp } from "lucide-react"
import { CartesianGrid, Area, AreaChart, XAxis, YAxis } from "recharts"
import { useEffect, useState } from "react"

import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart"

export const description = "Forecasted PM2.5 Index for 30 Days"

interface PM25PredictionResponse {
    tanggal: string[];
    pm25_prediksi: number[];
}

interface ChartDataPoint {
    date: Date;
    pm25index: number;
    label: string;
    fullDate: string;
}

const chartConfig = {
    pm25index: {
        label: " PM2.5",
        color: "#3b82f6", // blue-500
    },
} satisfies ChartConfig

export function ChartLineDefault() {
    const [forecastData, setForecastData] = useState<ChartDataPoint[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [stats, setStats] = useState({ avg: 0, min: 0, max: 0 });

    useEffect(() => {
        const fetchPredictionData = async () => {
            try {
                const response = await fetch('https://api.mars-dash.my.id/ramal_pm25');

                if (!response.ok) {
                    throw new Error('Failed to fetch PM2.5 prediction data');
                }

                const data: PM25PredictionResponse = await response.json();

                // Transform data untuk chart
                const transformedData: ChartDataPoint[] = data.tanggal.map((dateStr, index) => {
                    const date = new Date(dateStr);
                    return {
                        date,
                        pm25index: Math.round(data.pm25_prediksi[index]),
                        label: date.toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                        }),
                        fullDate: date.toLocaleDateString("id-ID", {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                        }),
                    };
                });

                // Hitung statistik
                const values = transformedData.map(d => d.pm25index);
                const avg = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
                const min = Math.min(...values);
                const max = Math.max(...values);

                setForecastData(transformedData);
                setStats({ avg, min, max });
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unknown error');
            } finally {
                setLoading(false);
            }
        };

        fetchPredictionData();
    }, []);

    // Generate date range untuk description
    const getDateRange = () => {
        if (forecastData.length === 0) return "";

        const firstDate = forecastData[0].date;
        const lastDate = forecastData[forecastData.length - 1].date;

        const formatDate = (date: Date) => {
            return date.toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric"
            });
        };

        return `${formatDate(firstDate)} - ${formatDate(lastDate)}`;
    };

    if (loading) {
        return (
            <Card className="shadow-none w-full h-[470px]">
                <CardHeader>
                    <CardTitle>Peramalan Indeks PM2.5</CardTitle>
                    <CardDescription>Memuat data prediksi...</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center">
                    <div className="flex items-center gap-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <span>Memuat data peramalan PM2.5...</span>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (error || forecastData.length === 0) {
        return (
            <Card className="shadow-none w-full h-[470px]">
                <CardHeader>
                    <CardTitle>Peramalan Indeks PM2.5</CardTitle>
                    <CardDescription>Error loading data</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center">
                    <div className="text-red-500 text-center">
                        <p>Gagal memuat data peramalan PM2.5</p>
                        <p className="text-sm text-gray-500 mt-2">{error}</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-none w-full h-[470px]">
            <CardHeader>
                <CardTitle>Peramalan Indeks PM2.5</CardTitle>
                <CardDescription>{getDateRange()}</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
                <ChartContainer config={chartConfig} className=" w-full h-full">
                    <AreaChart
                        data={forecastData}
                        className="p-0"
                    >
                        <defs>
                            <linearGradient id="fillPm25" x1="0" y1="0" x2="0" y2="1">
                                <stop
                                    offset="5%"
                                    stopColor="#3b82f6"
                                    stopOpacity={0.8}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="#3b82f6"
                                    stopOpacity={0.1}
                                />
                            </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="label"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            interval={4}
                        />
                        <YAxis
                            domain={[Math.max(0, stats.min - 2), stats.max + 2]}
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(val) => `${val}`}
                        />
                        <ChartTooltip
                            content={
                                <ChartTooltipContent
                                    hideLabel={false}
                                    labelFormatter={(value, payload) =>
                                        payload?.[0]?.payload?.fullDate ?? value
                                    }
                                    formatter={(value) => ["AQI PM2.5 : ", `${value}`,]}
                                />
                            }
                        />
                        <Area
                            dataKey="pm25index"
                            type="monotone"
                            fill="url(#fillPm25)"
                            fillOpacity={0.6}
                            stroke="#3b82f6"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ChartContainer>
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 text-sm">
                <div className="flex gap-2 leading-none font-medium">
                    <span>Rata-rata: {stats.avg}</span>
                    <span>Minimum: {stats.min}</span>
                    <span>Maksimum: {stats.max}</span>
                </div>
                <div className="text-muted-foreground leading-none">
                    Menampilkan hasil peramalan selama 30 hari ke depan menggunakan model prediksi AI
                </div>
            </CardFooter>
        </Card>
    )
}