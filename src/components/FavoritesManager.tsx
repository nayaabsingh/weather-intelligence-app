import React from 'react';
import { Bookmark, MapPin, X, Plus } from 'lucide-react';
import { LocationResult } from '../types';

interface FavoritesManagerProps {
  favorites: LocationResult[];
  activeLocation: LocationResult;
  onSelectFavorite: (location: LocationResult) => void;
  onRemoveFavorite: (id: number) => void;
}

export const FavoritesManager: React.FC<FavoritesManagerProps> = ({
  favorites,
  activeLocation,
  onSelectFavorite,
  onRemoveFavorite,
}) => {
  if (favorites.length === 0) return null;

  return (
    <div className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <Bookmark className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" /> Saved Favorites ({favorites.length})
        </span>
        <span className="text-[11px] text-slate-400">Click to load location</span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {favorites.map((loc) => {
          const isActive = activeLocation.id === loc.id || activeLocation.name.toLowerCase() === loc.name.toLowerCase();
          return (
            <div
              key={loc.id}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium shrink-0 transition-all ${
                isActive
                  ? 'bg-amber-500/20 text-amber-200 border-amber-500/40 shadow-sm'
                  : 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border-slate-700/80'
              }`}
            >
              <button
                onClick={() => onSelectFavorite(loc)}
                className="flex items-center gap-1.5 cursor-pointer"
              >
                <MapPin className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                <span>{loc.name}</span>
                {loc.country_code && (
                  <span className="text-[10px] text-slate-400 font-mono">({loc.country_code})</span>
                )}
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFavorite(loc.id);
                }}
                className="text-slate-400 hover:text-rose-400 p-0.5 rounded-md hover:bg-slate-700/60 transition-colors ml-1 cursor-pointer"
                title={`Remove ${loc.name} from saved locations`}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
