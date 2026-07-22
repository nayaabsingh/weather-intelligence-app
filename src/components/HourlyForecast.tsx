import React, { useMemo, useRef, useEffect } from 'react';
import { Clock, ChevronLeft, ChevronRight, Compass } from 'lucide-react';
import { HourlyForecast as HourlyForecastType, UnitSystem } from '../types';
import { WeatherIcon } from './WeatherIcon';
import { formatTemp, formatTimeHour, formatISODateLabel } from '../utils/unitConverter';

interface HourlyForecastProps {
  hourly?: HourlyForecastType;
  unit: UnitSystem;
  currentWeatherTime?: string;
  timezone?: string;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({
  hourly,
  unit,
  currentWeatherTime,
  timezone,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const nowCardRef = useRef<HTMLDivElement>(null);

  if (!hourly || !hourly.time || hourly.time.length === 0) return null;

  // Find the index corresponding to the current hour in the target timezone
  const nowIndex = useMemo(() => {
    if (!hourly || !hourly.time || hourly.time.length === 0) return 0;

    // 1. Match current_weather.time string e.g. "2026-07-22T10:00"
    if (currentWeatherTime) {
      const hourPrefix = currentWeatherTime.substring(0, 13);
      const idx = hourly.time.findIndex((t) => t.startsWith(hourPrefix));
      if (idx !== -1) return idx;
    }

    // 2. Compute current hour in target timezone using Intl.DateTimeFormat
    if (timezone && timezone !== 'auto') {
      try {
        const now = new Date();
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone: timezone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          hour12: false,
        });
        const parts = formatter.formatToParts(now);
        const p: Record<string, string> = {};
        parts.forEach((part) => {
          p[part.type] = part.value;
        });
        const h = p.hour === '24' ? '00' : p.hour;
        const targetHourStr = `${p.year}-${p.month}-${p.day}T${h}`;
        const idx = hourly.time.findIndex((t) => t.startsWith(targetHourStr));
        if (idx !== -1) return idx;
      } catch (e) {
        console.error('Target timezone calculation error:', e);
      }
    }

    // Fallback to first item if matching fails
    return 0;
  }, [hourly, currentWeatherTime, timezone]);

  // Center timeline scroll position on "Now"
  const scrollToNow = (smooth = true) => {
    if (nowCardRef.current && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const card = nowCardRef.current;
      const scrollLeft =
        card.offsetLeft - container.offsetWidth / 2 + card.offsetWidth / 2;
      container.scrollTo({
        left: Math.max(0, scrollLeft),
        behavior: smooth ? 'smooth' : 'auto',
      });
    }
  };

  useEffect(() => {
    // Initial auto-scroll on load or location change
    const timer = setTimeout(() => {
      scrollToNow(false);
    }, 120);
    return () => clearTimeout(timer);
  }, [hourly?.time?.[0], currentWeatherTime, timezone, nowIndex]);

  const handleScrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const handleScrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl mb-6 relative overflow-hidden">
      {/* Glow background accent */}
      <div className="absolute -top-12 -right-12 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl border border-sky-500/20 shadow-inner">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              Hourly Forecast Timeline
              <span className="text-xs font-mono font-normal text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
                {hourly.time.length} Hours
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Scroll left for past hours, right for upcoming forecast
            </p>
          </div>
        </div>

        {/* Scroll Actions & Jump to Now */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={() => scrollToNow(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 transition-all cursor-pointer shadow-sm active:scale-95"
            title="Scroll to current local hour"
          >
            <Compass className="w-3.5 h-3.5 text-sky-400 animate-spin-slow" />
            <span>Jump to Now</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={handleScrollLeft}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Scroll past hours"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="w-[1px] h-4 bg-slate-800" />
            <button
              onClick={handleScrollRight}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Scroll future hours"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scroll Timeline */}
      <div
        ref={scrollContainerRef}
        className="flex items-stretch gap-3 overflow-x-auto pb-4 pt-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900 scroll-smooth relative"
      >
        {hourly.time.map((timeStr: string, idx: number) => {
          const temp = hourly.temperature_2m[idx];
          const code = hourly.weathercode[idx];
          const precipProb = hourly.precipitation_probability?.[idx] ?? 0;
          const isNow = idx === nowIndex;
          const isPast = idx < nowIndex;
          const tempFormatted = formatTemp(temp, unit);

          // Check if this hour is midnight or index 0 to show date header
          const isMidnight = timeStr.endsWith('T00:00');
          const showDateHeader = isMidnight || idx === 0;
          const dateLabel = formatISODateLabel(timeStr);
          const hourFormatted = formatTimeHour(timeStr);

          return (
            <div
              key={timeStr}
              ref={isNow ? nowCardRef : null}
              className={`flex-shrink-0 w-28 p-3 rounded-2xl border text-center transition-all flex flex-col justify-between relative ${
                isNow
                  ? 'bg-gradient-to-b from-blue-600/30 to-sky-900/40 border-blue-400 ring-2 ring-blue-500/50 shadow-xl shadow-blue-500/20 scale-105 z-20'
                  : isPast
                  ? 'bg-slate-950/40 hover:bg-slate-900/60 border-slate-800/60 opacity-80 hover:opacity-100'
                  : 'bg-slate-950/70 hover:bg-slate-800/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Date Header for Midnight / Start */}
              {showDateHeader && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-800 text-sky-300 border border-sky-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow">
                  {dateLabel}
                </div>
              )}

              {/* Time Label & Status Badge */}
              <div className="mb-2 mt-1">
                {isNow ? (
                  <div className="inline-flex items-center gap-1 bg-blue-500 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    NOW
                  </div>
                ) : (
                  <div className={`text-xs font-semibold ${isPast ? 'text-slate-400' : 'text-slate-200'}`}>
                    {hourFormatted}
                  </div>
                )}
                {isNow && (
                  <div className="text-[11px] font-bold text-sky-200 mt-1">
                    {hourFormatted}
                  </div>
                )}
              </div>

              {/* Weather Icon */}
              <div className="my-1 flex justify-center">
                <div
                  className={`p-2 rounded-xl border ${
                    isNow
                      ? 'bg-blue-500/20 border-blue-400/40'
                      : 'bg-slate-900/80 border-slate-800/80'
                  }`}
                >
                  <WeatherIcon code={code} size={28} className="w-7 h-7" />
                </div>
              </div>

              {/* Temperature */}
              <div className={`text-sm font-extrabold my-1 ${isNow ? 'text-white text-base' : 'text-slate-100'}`}>
                {tempFormatted.formatted}
              </div>

              {/* Precipitation Probability */}
              <div
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full mt-auto inline-flex items-center justify-center gap-1 ${
                  precipProb > 30
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30 font-semibold'
                    : 'text-slate-500 bg-slate-900/40'
                }`}
              >
                💧 {precipProb}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
