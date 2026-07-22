import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, RefreshCw, Sparkles, CloudSun, Compass, ShieldAlert } from 'lucide-react';
import { LocationResult, WeatherData, UnitSystem } from './types';
import { DEFAULT_LOCATIONS, fetchWeatherData, reverseGeocode } from './services/openMeteoService';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { SmartIntelligenceCard } from './components/SmartIntelligenceCard';
import { DailyForecast } from './components/DailyForecast';
import { HourlyForecast } from './components/HourlyForecast';
import { FavoritesManager } from './components/FavoritesManager';
import { WeatherDetailsGrid } from './components/WeatherDetailsGrid';

const FAVORITES_KEY = 'weather_intelligence_favorites';
const UNIT_KEY = 'weather_intelligence_unit';
const LAST_LOCATION_KEY = 'weather_intelligence_last_loc';

export default function App() {
  // Unit System State
  const [unit, setUnit] = useState<UnitSystem>(() => {
    try {
      const saved = localStorage.getItem(UNIT_KEY);
      return (saved as UnitSystem) || 'metric';
    } catch {
      return 'metric';
    }
  });

  // Active Selected Location
  const [activeLocation, setActiveLocation] = useState<LocationResult>(() => {
    try {
      const saved = localStorage.getItem(LAST_LOCATION_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_LOCATIONS[0]; // Tokyo default
  });

  // Weather Data State
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Favorites List
  const [favorites, setFavorites] = useState<LocationResult[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [DEFAULT_LOCATIONS[0], DEFAULT_LOCATIONS[1], DEFAULT_LOCATIONS[2]];
    } catch {
      return [DEFAULT_LOCATIONS[0], DEFAULT_LOCATIONS[1]];
    }
  });

  // Save favorites to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch (e) {
      console.error('Failed to save favorites to localStorage', e);
    }
  }, [favorites]);

  // Save unit system preference
  useEffect(() => {
    try {
      localStorage.setItem(UNIT_KEY, unit);
    } catch (e) {
      console.error('Failed to save unit to localStorage', e);
    }
  }, [unit]);

  // Fetch Weather Handler
  const loadWeather = useCallback(async (location: LocationResult) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherData(location);
      setWeatherData(data);
      setActiveLocation(location);
      localStorage.setItem(LAST_LOCATION_KEY, JSON.stringify(location));
    } catch (err: any) {
      console.error('Weather load error:', err);
      setError(
        err.message || 'Failed to fetch weather data. Please check your network connection and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial Load on Mount
  useEffect(() => {
    loadWeather(activeLocation);
  }, []);

  // Toggle Unit
  const handleToggleUnit = () => {
    setUnit((prev) => (prev === 'metric' ? 'imperial' : 'metric'));
  };

  // Toggle Favorite
  const handleToggleFavorite = () => {
    if (!activeLocation) return;
    const exists = favorites.some((f) => f.id === activeLocation.id || f.name.toLowerCase() === activeLocation.name.toLowerCase());
    if (exists) {
      setFavorites((prev) => prev.filter((f) => f.id !== activeLocation.id && f.name.toLowerCase() !== activeLocation.name.toLowerCase()));
    } else {
      setFavorites((prev) => [...prev, activeLocation]);
    }
  };

  const handleRemoveFavorite = (id: number) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  // GPS User Geolocation
  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const loc = await reverseGeocode(latitude, longitude);
          await loadWeather(loc);
        } catch (err) {
          setError('Could not retrieve weather for your exact GPS coordinates.');
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError('Location access was denied. Please select a city using the search bar.');
        } else {
          setError('Unable to acquire location coordinates.');
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const isCurrentFavorite = favorites.some(
    (f) => f.id === activeLocation.id || f.name.toLowerCase() === activeLocation.name.toLowerCase()
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 antialiased font-sans selection:bg-blue-500 selection:text-white pb-12 pt-4 px-3 sm:px-6 md:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <Header
          unit={unit}
          onToggleUnit={handleToggleUnit}
          onLocateUser={handleLocateUser}
          isLocating={isLocating}
        />

        {/* Search Bar & City Selector */}
        <SearchBar
          onSelectLocation={loadWeather}
          currentLocationName={activeLocation.name}
        />

        {/* Saved Favorites Shortcut Bar */}
        <FavoritesManager
          favorites={favorites}
          activeLocation={activeLocation}
          onSelectFavorite={loadWeather}
          onRemoveFavorite={handleRemoveFavorite}
        />

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="w-full bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center animate-pulse mb-6 flex flex-col items-center justify-center min-h-[380px]">
            <CloudSun className="w-16 h-16 text-blue-500 animate-bounce mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              Loading Weather Intelligence...
            </h3>
            <p className="text-sm text-slate-400 max-w-sm">
              Fetching real-time satellite metrics and 7-day forecast for{' '}
              <span className="text-blue-400 font-semibold">{activeLocation.name}</span>.
            </p>
          </div>
        )}

        {/* Error Alert Box */}
        {error && !isLoading && (
          <div className="w-full bg-rose-950/40 border border-rose-500/30 rounded-3xl p-6 mb-6 text-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-base text-rose-300">Weather Data Unavailable</h4>
                <p className="text-xs sm:text-sm text-rose-200/80 mt-0.5">{error}</p>
              </div>
            </div>

            <button
              onClick={() => loadWeather(activeLocation)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center gap-2 shrink-0 cursor-pointer shadow-md"
            >
              <RefreshCw className="w-4 h-4" /> Retry Request
            </button>
          </div>
        )}

        {/* Main Weather Content */}
        {!isLoading && weatherData && (
          <main className="space-y-6">
            {/* 1. Hero Current Weather View */}
            <CurrentWeatherCard
              data={weatherData}
              unit={unit}
              isFavorite={isCurrentFavorite}
              onToggleFavorite={handleToggleFavorite}
            />

            {/* 2. Smart Weather Intelligence & Planning Engine */}
            <SmartIntelligenceCard data={weatherData} />

            {/* 3. 7-Day Forecast Section */}
            <DailyForecast daily={weatherData.daily} unit={unit} />

            {/* 4. Hourly Forecast Timeline */}
            <HourlyForecast
              hourly={weatherData.hourly}
              unit={unit}
              currentWeatherTime={weatherData.current_weather?.time}
              timezone={weatherData.timezone}
            />

            {/* 5. In-Depth Weather Details Grid */}
            <WeatherDetailsGrid data={weatherData} unit={unit} />
          </main>
        )}

        {/* Footer */}
        <footer className="mt-12 pt-6 border-t border-slate-900 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-blue-400" />
            <span className="font-medium text-slate-400">Weather Intelligence App</span>
            <span>— Client-side Cloudflare Pages Compatible</span>
          </div>
          <div>
            Powered by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">Open-Meteo Weather & Geocoding API</a>
          </div>
        </footer>
      </div>
    </div>
  );
}
