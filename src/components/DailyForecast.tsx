import React from 'react';
import { Calendar, CloudRain } from 'lucide-react';
import { DailyForecast as DailyForecastType, UnitSystem } from '../types';
import { WeatherIcon } from './WeatherIcon';
import { getWmoCondition } from '../utils/wmoCodes';
import {
  formatTemp,
  formatPrecipitation,
  formatDateDayName,
  formatDateShort,
} from '../utils/unitConverter';

interface DailyForecastProps {
  daily: DailyForecastType;
  unit: UnitSystem;
}

export const DailyForecast: React.FC<DailyForecastProps> = ({ daily, unit }) => {
  if (!daily || !daily.time || daily.time.length === 0) return null;

  // Take up to 7 days
  const days = daily.time.slice(0, 7);

  // Overall max/min across the 7 days for relative temp range visualizer bar
  const globalMax = Math.max(...daily.temperature_2m_max.slice(0, 7));
  const globalMin = Math.min(...daily.temperature_2m_min.slice(0, 7));
  const range = Math.max(1, globalMax - globalMin);

  return (
    <div className="w-full bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl mb-6 relative overflow-hidden">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600/20 text-blue-400 rounded-2xl border border-blue-500/20">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              7-Day Weather Forecast
            </h2>
            <p className="text-xs text-slate-400">
              Daily temperature ranges, weather conditions & expected rainfall
            </p>
          </div>
        </div>

        <span className="text-xs font-mono text-slate-400 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
          7 Days
        </span>
      </div>

      {/* 7-Card Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
        {days.map((timeStr: string, idx: number) => {
          const code = daily.weathercode[idx];
          const condition = getWmoCondition(code);
          const maxTemp = daily.temperature_2m_max[idx];
          const minTemp = daily.temperature_2m_min[idx];
          const precip = daily.precipitation_sum[idx] ?? 0;

          const maxFormatted = formatTemp(maxTemp, unit);
          const minFormatted = formatTemp(minTemp, unit);
          const precipFormatted = formatPrecipitation(precip, unit);

          const dayLabel = formatDateDayName(timeStr);
          const dateLabel = formatDateShort(timeStr);

          // Calculate temperature bar left & width percentage
          const minPct = Math.round(((minTemp - globalMin) / range) * 100);
          const maxPct = Math.round(((maxTemp - globalMin) / range) * 100);
          const widthPct = Math.max(12, maxPct - minPct);

          const isToday = dayLabel === 'Today';

          return (
            <div
              key={timeStr}
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between group hover:border-blue-500/50 hover:bg-slate-800/80 ${
                isToday
                  ? 'bg-blue-950/30 border-blue-500/40 shadow-lg shadow-blue-500/5'
                  : 'bg-slate-950/50 border-slate-800'
              }`}
            >
              {/* Day & Date Header */}
              <div className="text-center mb-3">
                <div
                  className={`text-sm font-bold ${
                    isToday ? 'text-blue-400' : 'text-slate-200'
                  }`}
                >
                  {dayLabel}
                </div>
                <div className="text-[11px] text-slate-400">{dateLabel}</div>
              </div>

              {/* Icon & Condition Label */}
              <div className="flex flex-col items-center my-2">
                <div className="p-2.5 bg-slate-900/80 rounded-2xl border border-slate-800 mb-2 group-hover:scale-110 transition-transform">
                  <WeatherIcon code={code} size={36} className="w-9 h-9" />
                </div>
                <span className="text-xs font-semibold text-slate-300 text-center line-clamp-1 h-4">
                  {condition.label}
                </span>
              </div>

              {/* Temperatures */}
              <div className="mt-3 pt-3 border-t border-slate-800/80">
                <div className="flex items-center justify-between text-xs font-bold mb-2">
                  <span className="text-rose-400">{maxFormatted.formatted}</span>
                  <span className="text-blue-400">{minFormatted.formatted}</span>
                </div>

                {/* Relative Range Bar */}
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden relative mb-2">
                  <div
                    className="absolute top-0 bottom-0 bg-gradient-to-r from-blue-500 to-rose-500 rounded-full"
                    style={{
                      left: `${minPct}%`,
                      width: `${widthPct}%`,
                    }}
                  />
                </div>

                {/* Precipitation Sum */}
                <div className="flex items-center justify-center gap-1 text-[11px] font-medium text-slate-400">
                  <CloudRain className="w-3 h-3 text-sky-400 shrink-0" />
                  <span>{precip > 0 ? precipFormatted : '0 mm'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
