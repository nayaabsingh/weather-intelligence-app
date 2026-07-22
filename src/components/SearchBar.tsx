import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Loader2, History } from 'lucide-react';
import { LocationResult } from '../types';
import { searchCities, DEFAULT_LOCATIONS } from '../services/openMeteoService';

interface SearchBarProps {
  onSelectLocation: (location: LocationResult) => void;
  currentLocationName?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSelectLocation,
  currentLocationName,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<LocationResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced geocoding search
  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    if (query.trim().length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      setSearchError(null);
      return;
    }

    setIsLoading(true);
    setSearchError(null);

    debounceTimerRef.current = setTimeout(async () => {
      try {
        const results = await searchCities(query);
        setSuggestions(results);
        setIsOpen(true);
        if (results.length === 0) {
          setSearchError(`No cities found matching "${query}"`);
        }
      } catch (err) {
        setSearchError('Could not perform location search. Please try again.');
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 350);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [query]);

  // Click outside listener to dismiss suggestions
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (loc: LocationResult) => {
    onSelectLocation(loc);
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (suggestions.length > 0) {
        handleSelect(suggestions[0]);
      } else if (query.trim().length >= 2) {
        // Direct search execution
        setIsLoading(true);
        searchCities(query)
          .then((results) => {
            if (results.length > 0) {
              handleSelect(results[0]);
            } else {
              setSearchError(`City "${query}" not found.`);
            }
          })
          .catch(() => setSearchError('Search request failed.'))
          .finally(() => setIsLoading(false));
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="w-full relative mb-6 z-30">
      <div className="relative flex items-center">
        <div className="absolute left-4 text-slate-400 pointer-events-none">
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
          ) : (
            <Search className="w-5 h-5 text-slate-400" />
          )}
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search city (e.g. London, Tokyo, Sydney, San Francisco)..."
          className="w-full bg-slate-900/90 hover:bg-slate-900 border border-slate-700/80 focus:border-blue-500/80 focus:ring-2 focus:ring-blue-500/20 text-slate-100 placeholder-slate-400 text-sm sm:text-base rounded-2xl pl-12 pr-28 py-3.5 shadow-lg transition-all outline-none"
        />

        {query && (
          <button
            onClick={() => {
              setQuery('');
              setSuggestions([]);
              setSearchError(null);
            }}
            className="absolute right-20 text-slate-400 hover:text-slate-200 p-1.5 rounded-lg transition-colors cursor-pointer"
            title="Clear text"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <button
          onClick={() => {
            if (suggestions.length > 0) handleSelect(suggestions[0]);
            else if (query.trim().length >= 2) {
              setIsLoading(true);
              searchCities(query).then((res) => {
                if (res.length > 0) handleSelect(res[0]);
                else setSearchError(`City "${query}" not found.`);
              }).finally(() => setIsLoading(false));
            }
          }}
          disabled={!query.trim() || isLoading}
          className="absolute right-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-md cursor-pointer"
        >
          Search
        </button>
      </div>

      {/* Quick popular city shortcuts */}
      <div className="flex items-center gap-2 mt-2.5 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs text-slate-400 font-medium shrink-0 flex items-center gap-1">
          <History className="w-3 h-3 text-slate-500" /> Quick cities:
        </span>
        {DEFAULT_LOCATIONS.map((loc) => (
          <button
            key={loc.id}
            onClick={() => onSelectLocation(loc)}
            className={`text-xs px-2.5 py-1 rounded-lg border font-medium whitespace-nowrap transition-all cursor-pointer ${
              currentLocationName?.toLowerCase() === loc.name.toLowerCase()
                ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300 border-slate-700/60 hover:border-slate-600'
            }`}
          >
            {loc.name}
          </button>
        ))}
      </div>

      {/* Error message */}
      {searchError && (
        <div className="mt-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-xl flex items-center justify-between">
          <span>{searchError}</span>
          <button onClick={() => setSearchError(null)} className="text-rose-400 hover:text-rose-200">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Suggestions Dropdown */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl overflow-hidden z-50 divide-y divide-slate-800/80 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="px-3 py-2 bg-slate-950/60 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Matching Locations ({suggestions.length})
          </div>
          <div className="max-h-64 overflow-y-auto">
            {suggestions.map((item) => {
              const fullRegion = [item.admin1, item.country].filter(Boolean).join(', ');
              const popFormatted = item.population && item.population > 0
                ? item.population >= 1_000_000
                  ? `${(item.population / 1_000_000).toFixed(1)}M pop`
                  : `${Math.round(item.population / 1_000)}k pop`
                : null;

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className="w-full text-left px-4 py-3 hover:bg-slate-800/90 transition-colors flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-blue-400 mt-0.5 shrink-0 group-hover:scale-110 transition-transform" />
                    <div>
                      <div className="text-sm font-semibold text-slate-100 group-hover:text-blue-300 flex items-center gap-2">
                        <span>{item.name}{fullRegion ? `, ${fullRegion}` : ''}</span>
                        {item.feature_code === 'PPLX' && (
                          <span className="text-[10px] font-mono text-amber-300/80 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.2 rounded shrink-0">
                            Suburb
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                        {popFormatted && (
                          <span className="text-amber-400/90 font-medium">
                            {popFormatted}
                          </span>
                        )}
                        {popFormatted && <span>•</span>}
                        <span className="font-mono text-[11px] text-slate-400">
                          {item.latitude.toFixed(2)}°, {item.longitude.toFixed(2)}°
                        </span>
                      </div>
                    </div>
                  </div>

                  {item.country_code && (
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {item.country_code}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
