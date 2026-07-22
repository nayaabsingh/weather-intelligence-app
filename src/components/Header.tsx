import React from 'react';
import { CloudSun, Navigation, Sparkles, SlidersHorizontal } from 'lucide-react';
import { UnitSystem } from '../types';

interface HeaderProps {
  unit: UnitSystem;
  onToggleUnit: () => void;
  onLocateUser: () => void;
  isLocating: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  unit,
  onToggleUnit,
  onLocateUser,
  isLocating,
}) => {
  return (
    <header className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden mb-6">
      {/* Subtle background glow ambient lights */}
      <div className="absolute -top-24 -left-20 w-56 h-56 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-20 w-56 h-56 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-gradient-to-tr from-blue-600 to-cyan-500 rounded-xl shadow-lg shadow-blue-500/20 text-white flex items-center justify-center">
            <CloudSun className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Weather Intelligence App
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <Sparkles className="w-3 h-3" /> Live API
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Real-time insights & smart planning recommendations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end">
          {/* Locate Me GPS Button */}
          <button
            onClick={onLocateUser}
            disabled={isLocating}
            title="Use Current Location (GPS)"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700 transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Navigation className={`w-4 h-4 text-cyan-400 ${isLocating ? 'animate-spin' : ''}`} />
            <span className="hidden xs:inline">
              {isLocating ? 'Locating...' : 'My Location'}
            </span>
          </button>

          {/* Metric / Imperial Unit Switcher */}
          <div className="flex items-center bg-slate-800/90 p-1 rounded-xl border border-slate-700 shadow-inner">
            <button
              onClick={() => unit !== 'metric' && onToggleUnit()}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                unit === 'metric'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              °C, km/h
            </button>
            <button
              onClick={() => unit !== 'imperial' && onToggleUnit()}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                unit === 'imperial'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              °F, mph
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
