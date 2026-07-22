import React from 'react';
import {
  Wind,
  Droplets,
  Sun,
  Sunrise,
  Sunset,
  Mountain,
  Gauge,
  Eye,
  Compass,
} from 'lucide-react';
import { WeatherData, UnitSystem } from '../types';
import { formatSpeed, formatWindDirection } from '../utils/unitConverter';

interface WeatherDetailsGridProps {
  data: WeatherData;
  unit: UnitSystem;
}

export const WeatherDetailsGrid: React.FC<WeatherDetailsGridProps> = ({ data, unit }) => {
  const current = data.current_weather;
  const daily = data.daily;

  const windFormatted = formatSpeed(current.windspeed, unit);
  const maxWindKmh = daily?.windspeed_10m_max?.[0] ?? current.windspeed;
  const maxWindFormatted = formatSpeed(maxWindKmh, unit);

  const humidity = data.hourly?.relative_humidity_2m?.[0] ?? 60;
  const uvIndex = daily?.uv_index_max?.[0] ?? 3;

  // Sunrise and Sunset times
  const sunriseRaw = daily?.sunrise?.[0];
  const sunsetRaw = daily?.sunset?.[0];

  const formatTimeString = (isoStr?: string) => {
    if (!isoStr) return '--:--';
    const date = new Date(isoStr);
    if (isNaN(date.getTime())) return '--:--';
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const sunriseFormatted = formatTimeString(sunriseRaw);
  const sunsetFormatted = formatTimeString(sunsetRaw);

  return (
    <div className="w-full bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl mb-6">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/20 text-cyan-400 rounded-2xl border border-cyan-500/20">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Weather Metrics & Dynamics
            </h2>
            <p className="text-xs text-slate-400">
              In-depth atmospheric parameters & solar cycle
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {/* Wind Details Card */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span className="flex items-center gap-1.5">
              <Wind className="w-4 h-4 text-cyan-400" /> Wind Metrics
            </span>
            <span>Max {maxWindFormatted.formatted}</span>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {windFormatted.formatted}
          </div>
          <div className="text-xs text-slate-400 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-cyan-400" /> Direction: {current.winddirection}° ({formatWindDirection(current.winddirection)})
          </div>
        </div>

        {/* Humidity Card */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span className="flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-blue-400" /> Relative Humidity
            </span>
            <span>{humidity > 70 ? 'High' : humidity < 30 ? 'Low' : 'Comfortable'}</span>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {humidity}%
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-1">
            <div
              className="bg-gradient-to-r from-blue-600 to-cyan-400 h-full rounded-full"
              style={{ width: `${Math.min(100, humidity)}%` }}
            />
          </div>
        </div>

        {/* UV Index Card */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span className="flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-amber-400" /> Maximum UV Index
            </span>
            <span className="text-amber-400 font-semibold">{uvIndex} Index</span>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {uvIndex >= 8 ? 'Very High 🔴' : uvIndex >= 6 ? 'High 🟡' : uvIndex >= 3 ? 'Moderate 🟢' : 'Low 🟢'}
          </div>
          <div className="text-xs text-slate-400">
            {uvIndex >= 6 ? 'Sun protection required' : 'Minimal sun hazard'}
          </div>
        </div>

        {/* Sunrise & Sunset Cycle */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="text-slate-400 text-xs font-medium mb-2 flex items-center justify-between">
            <span>Solar Arc</span>
            <span className="text-[10px] text-slate-500 font-mono">{data.timezone}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center my-1">
            <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
              <div className="text-[10px] text-amber-400 font-semibold flex items-center justify-center gap-1 mb-0.5">
                <Sunrise className="w-3.5 h-3.5" /> Sunrise
              </div>
              <div className="text-xs font-bold text-white">{sunriseFormatted}</div>
            </div>
            <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
              <div className="text-[10px] text-orange-400 font-semibold flex items-center justify-center gap-1 mb-0.5">
                <Sunset className="w-3.5 h-3.5" /> Sunset
              </div>
              <div className="text-xs font-bold text-white">{sunsetFormatted}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
