import React, { useState, useEffect } from 'react';
import { MapPin, Wind, Thermometer, Droplets, Sun, Compass, BookmarkPlus, BookmarkCheck, Globe, Clock } from 'lucide-react';
import { WeatherData, UnitSystem } from '../types';
import { WeatherIcon } from './WeatherIcon';
import { getWmoCondition } from '../utils/wmoCodes';
import {
  formatTemp,
  formatSpeed,
  formatWindDirection,
  formatCoordinates,
  formatExactCoordinates,
  formatLocalTimeInZone,
  formatLocalDateInZone,
} from '../utils/unitConverter';

interface CurrentWeatherCardProps {
  data: WeatherData;
  unit: UnitSystem;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

const TargetLocationClock: React.FC<{ timezone: string }> = ({ timezone }) => {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = formatLocalTimeInZone(timezone, now);
  const dateStr = formatLocalDateInZone(timezone, now);

  return (
    <div className="inline-flex flex-wrap items-center gap-2 bg-slate-900/90 text-amber-300 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium border border-amber-500/30 shadow-lg">
      <Clock className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
      <span>Local Time:</span>
      <strong className="font-mono text-white tracking-wide">{timeStr}</strong>
      <span className="text-slate-500">•</span>
      <span className="text-slate-300">{dateStr}</span>
      <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
        ({timezone || 'UTC'})
      </span>
    </div>
  );
};

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  data,
  unit,
  isFavorite,
  onToggleFavorite,
}) => {
  const current = data.current_weather;
  const condition = getWmoCondition(current.weathercode);
  const location = data.location;
  const targetTimezone = data.timezone || location.timezone || 'auto';

  const tempFormatted = formatTemp(current.temperature, unit);
  const windFormatted = formatSpeed(current.windspeed, unit);

  // Daily high and low
  const maxTemp = data.daily?.temperature_2m_max?.[0] ?? current.temperature;
  const minTemp = data.daily?.temperature_2m_min?.[0] ?? current.temperature;
  const maxTempFormatted = formatTemp(maxTemp, unit);
  const minTempFormatted = formatTemp(minTemp, unit);

  // Additional current stats from hourly or daily
  const humidity = data.hourly?.relative_humidity_2m?.[0] ?? 60;
  const uvIndex = data.daily?.uv_index_max?.[0] ?? 3;

  // Theme gradient based on WMO category
  const themeGradients: Record<string, string> = {
    clear: 'from-blue-900/40 via-sky-900/30 to-slate-900/80 border-sky-500/30',
    cloudy: 'from-slate-900/80 via-slate-800/50 to-slate-900/80 border-slate-700/50',
    rain: 'from-slate-900/90 via-blue-950/60 to-slate-900/90 border-blue-500/30',
    snow: 'from-slate-900/80 via-cyan-950/40 to-slate-900/90 border-cyan-400/30',
    thunder: 'from-indigo-950/80 via-slate-900/90 to-purple-950/60 border-purple-500/40',
    fog: 'from-slate-900/90 via-slate-800/60 to-slate-900/90 border-slate-600/40',
  };

  const activeGradient = themeGradients[condition.themeCategory] || themeGradients.cloudy;

  const regionParts = [location.admin1, location.country]
    .filter(Boolean)
    .filter((part) => !location.name.toLowerCase().includes(part!.toLowerCase()));
  const regionSubtitle = regionParts.join(', ');

  return (
    <div className={`w-full bg-gradient-to-br ${activeGradient} border rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl transition-all mb-6`}>
      {/* Decorative radial background light */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Card Header: Location Name & Favorite Button */}
      <div className="flex items-start justify-between gap-4 mb-5 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <MapPin className="w-5 h-5 text-blue-400 shrink-0" />
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {location.name}
            </h2>
            {location.country_code && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {location.country_code}
              </span>
            )}
          </div>

          <div className="pl-7 space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-400">
              {regionSubtitle && (
                <>
                  <span className="text-slate-200 font-medium">{regionSubtitle}</span>
                  <span className="text-slate-600">•</span>
                </>
              )}
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-300 bg-sky-950/70 px-2.5 py-1 rounded-lg border border-sky-500/30 shadow-sm">
                <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                {formatCoordinates(location.latitude, location.longitude)}
                <span className="text-[10px] text-slate-400 font-normal hidden xs:inline">
                  ({formatExactCoordinates(location.latitude, location.longitude)})
                </span>
              </span>
            </div>

            {/* Target Timezone Live Clock Banner */}
            <div>
              <TargetLocationClock timezone={targetTimezone} />
            </div>
          </div>
        </div>

        <button
          onClick={onToggleFavorite}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all border cursor-pointer shrink-0 ${
            isFavorite
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
              : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
          }`}
          title={isFavorite ? 'Remove from favorites' : 'Save to favorite locations'}
        >
          {isFavorite ? (
            <>
              <BookmarkCheck className="w-4 h-4 text-amber-400 fill-amber-400/20" /> Saved
            </>
          ) : (
            <>
              <BookmarkPlus className="w-4 h-4 text-slate-400" /> Save
            </>
          )}
        </button>
      </div>

      {/* Main Temperature & Weather Visual */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center mb-6 relative z-10">
        <div className="md:col-span-7 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
          <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800/80 shadow-inner flex items-center justify-center shrink-0">
            <WeatherIcon code={current.weathercode} size={68} className="w-16 h-16 sm:w-20 sm:h-20" />
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-center sm:justify-start gap-x-4 gap-y-1">
              <span className="text-5xl sm:text-6xl font-black text-white tracking-tighter">
                {tempFormatted.formatted}
              </span>

              {current.apparent_temperature !== undefined && (
                <div className="inline-flex items-center gap-1.5 bg-sky-500/15 border border-sky-500/30 px-3 py-1 rounded-xl text-sky-200 shadow-sm">
                  <Thermometer className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="text-xs font-semibold text-slate-300">Feels Like:</span>
                  <span className="text-lg font-extrabold text-white">
                    {formatTemp(current.apparent_temperature, unit).formatted}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-2">
              <div className="text-lg font-semibold text-slate-200 flex items-center justify-center sm:justify-start gap-2">
                <span>{condition.label}</span>
                {data.elevation !== undefined && data.elevation > 0 && (
                  <span className="text-xs font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-700">
                    Elev: {Math.round(data.elevation)}m
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 max-w-sm mt-0.5">
                {condition.description}
              </p>
            </div>
          </div>
        </div>

        {/* High/Low & Quick Snapshot Panel */}
        <div className="md:col-span-5 bg-slate-900/50 rounded-2xl p-4 border border-slate-800/80 divide-y divide-slate-800/80">
          <div className="flex items-center justify-between pb-3">
            <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
              <Thermometer className="w-4 h-4 text-rose-400" /> Day High / Low
            </span>
            <span className="text-sm font-bold text-slate-200">
              <span className="text-rose-400">{maxTempFormatted.formatted}</span>
              <span className="text-slate-500 mx-1.5">/</span>
              <span className="text-blue-400">{minTempFormatted.formatted}</span>
            </span>
          </div>

          <div className="flex items-center justify-between py-3">
            <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
              <Wind className="w-4 h-4 text-cyan-400" /> Wind Speed
            </span>
            <span className="text-sm font-semibold text-slate-200 flex items-center gap-1">
              {windFormatted.formatted}
              <span className="text-xs font-normal text-slate-400">
                ({formatWindDirection(current.winddirection)})
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between pt-3">
            <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
              <Droplets className="w-4 h-4 text-blue-400" /> Humidity
            </span>
            <span className="text-sm font-semibold text-slate-200">
              {humidity}%
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Metric Pills */}
      <div className="grid grid-cols-2 xs:grid-cols-4 gap-3 relative z-10 pt-2 border-t border-slate-800/60">
        <div className="bg-slate-900/40 rounded-xl p-3 border border-slate-800/60 text-center">
          <div className="text-[11px] text-slate-400 font-medium mb-1">Wind Dir</div>
          <div className="text-xs font-bold text-slate-200 flex items-center justify-center gap-1">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            {current.winddirection}° {formatWindDirection(current.winddirection)}
          </div>
        </div>

        <div className="bg-slate-900/40 rounded-xl p-3 border border-slate-800/60 text-center">
          <div className="text-[11px] text-slate-400 font-medium mb-1">UV Index</div>
          <div className="text-xs font-bold text-slate-200 flex items-center justify-center gap-1">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            {uvIndex} ({uvIndex > 6 ? 'High' : uvIndex > 3 ? 'Moderate' : 'Low'})
          </div>
        </div>

        <div className="bg-slate-900/40 rounded-xl p-3 border border-slate-800/60 text-center">
          <div className="text-[11px] text-slate-400 font-medium mb-1">Condition Code</div>
          <div className="text-xs font-bold text-slate-200 font-mono">
            WMO #{current.weathercode}
          </div>
        </div>

        <div className="bg-slate-900/40 rounded-xl p-3 border border-slate-800/60 text-center">
          <div className="text-[11px] text-slate-400 font-medium mb-1">Day/Night</div>
          <div className="text-xs font-bold text-slate-200">
            {current.is_day ? '☀️ Daytime' : '🌙 Nighttime'}
          </div>
        </div>
      </div>
    </div>
  );
};
