"use client"
import Image from "next/image";
import { NavigationMenuDemo } from "./navigasi";
import { useTheme } from "next-themes"
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartLineDefault } from "./linechart";
import { WeatherForecastCards } from "./weather-forecast-cards";
import { CurrentConditions } from "./weather-current-cards";
import { useState, useEffect } from "react";
import {
  MapPin,
  CalendarDays,
  Clock,
} from "lucide-react";

export default function Home() {
  const [forecastView, setForecastView] = useState('pm25'); // 'pm25' or 'weather'
  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const updateDateTime = () => {
      const jakartaTime = new Date().toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });

      const jakartaDate = new Date().toLocaleDateString("id-ID", {
        timeZone: "Asia/Jakarta",
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      setCurrentTime(jakartaTime);
      setCurrentDate(jakartaDate);
    };

    // Update immediately
    updateDateTime();

    // Update every second
    const interval = setInterval(updateDateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex justify-center">
          <NavigationMenuDemo />
        </div>

        <div className="mt-12 space-y-8 w-full max-w-screen-2xl">
          <h2 className="scroll-m-20 border-b pb-6 text-4xl font-semibold tracking-tight first:mt-0">
            Kondisi Saat Ini
          </h2>

          {/* Info Lokasi dan Tanggal */}
          <div className="flex items-center justify-between bg-gray-50 rounded-xl p-6 mt-4">
            <div className="flex items-center gap-3">
              <MapPin className="w-7 h-7 text-gray-600" />
              <span className="text-2xl font-medium text-gray-800">Jakarta Pusat</span>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <CalendarDays className="w-7 h-7 text-gray-600" />
                <span className="text-lg text-gray-600">{currentDate}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-7 h-7 text-gray-600" />
                <span className="text-lg text-gray-600 font-mono">{currentTime} WIB</span>
              </div>
            </div>
          </div>

          {/* Grid utama 3 kolom */}
          <CurrentConditions />

        </div>

        {/* Section Peramalan 30 Hari */}
        <div className="mt-12">
          <div className="flex items-center justify-between pb-6 border-b ">
            <h2 className="scroll-m-20 text-4xl font-semibold tracking-tight first:mt-0">
              Peramalan 30 Hari Kedepan
            </h2>

            {/* Toggle Buttons */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setForecastView('pm25')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${forecastView === 'pm25'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                PM2.5
              </button>
              <button
                onClick={() => setForecastView('weather')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${forecastView === 'weather'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                Cuaca
              </button>
            </div>
          </div>

          {/* Content based on selected view */}
          {forecastView === 'pm25' ? (
            <div className="mt-10">
              <ChartLineDefault />
            </div>
          ) : (
            <div className="mt-10">
              <WeatherForecastCards days={30} />
            </div>
          )}
        </div>

      </div>
    </div>
  );
}