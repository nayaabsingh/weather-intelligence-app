import { LocationResult, WeatherData } from '../types';

export const DEFAULT_LOCATIONS: LocationResult[] = [
  {
    id: 1,
    name: 'Tokyo',
    latitude: 35.6762,
    longitude: 139.6503,
    country: 'Japan',
    country_code: 'JP',
    admin1: 'Tokyo',
    timezone: 'Asia/Tokyo',
  },
  {
    id: 2,
    name: 'London',
    latitude: 51.5074,
    longitude: -0.1278,
    country: 'United Kingdom',
    country_code: 'GB',
    admin1: 'England',
    timezone: 'Europe/London',
  },
  {
    id: 3,
    name: 'New York',
    latitude: 40.7128,
    longitude: -74.006,
    country: 'United States',
    country_code: 'US',
    admin1: 'New York',
    timezone: 'America/New_York',
  },
  {
    id: 4,
    name: 'Paris',
    latitude: 48.8566,
    longitude: 2.3522,
    country: 'France',
    country_code: 'FR',
    admin1: 'Île-de-France',
    timezone: 'Europe/Paris',
  },
  {
    id: 5,
    name: 'Sydney',
    latitude: -33.8688,
    longitude: 151.2093,
    country: 'Australia',
    country_code: 'AU',
    admin1: 'New South Wales',
    timezone: 'Australia/Sydney',
  },
];

export async function searchCities(query: string): Promise<LocationResult[]> {
  if (!query || query.trim().length < 2) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query.trim()
  )}&count=10&language=en&format=json`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Geocoding server error (${response.status})`);
    }
    const data = await response.json();
    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }
    const results: LocationResult[] = data.results.map((item: any) => ({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      elevation: item.elevation,
      feature_code: item.feature_code,
      country_code: item.country_code,
      country: item.country,
      admin1: item.admin1,
      admin2: item.admin2,
      timezone: item.timezone,
      population: item.population || 0,
    }));

    // Prioritize standalone towns/cities (feature_code !== 'PPLX') over city suburbs/neighborhoods ('PPLX')
    results.sort((a, b) => {
      const aIsSuburb = a.feature_code === 'PPLX';
      const bIsSuburb = b.feature_code === 'PPLX';

      if (aIsSuburb !== bIsSuburb) {
        return aIsSuburb ? 1 : -1;
      }

      return (b.population || 0) - (a.population || 0);
    });

    return results;
  } catch (error) {
    console.error('Failed to fetch city search results:', error);
    throw error;
  }
}

export async function fetchWeatherData(location: LocationResult): Promise<WeatherData> {
  const { latitude, longitude, elevation } = location;

  const elevationParam = elevation !== undefined && elevation !== null ? `&elevation=${elevation}` : '';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}${elevationParam}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max,uv_index_max,sunrise,sunset&hourly=temperature_2m,relative_humidity_2m,weathercode,windspeed_10m,precipitation_probability&timezone=auto&past_days=1`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather service response error (${response.status})`);
    }
    const data = await response.json();

    const currentRaw = data.current || {};
    const currentWeatherRaw = data.current_weather || {};

    if (!data.daily || (!data.current && !data.current_weather)) {
      throw new Error('Incomplete weather payload received');
    }

    const current_weather = {
      time: currentRaw.time || currentWeatherRaw.time || new Date().toISOString(),
      temperature: currentRaw.temperature_2m ?? currentWeatherRaw.temperature ?? 0,
      apparent_temperature: currentRaw.apparent_temperature ?? currentRaw.temperature_2m ?? currentWeatherRaw.temperature,
      relative_humidity_2m: currentRaw.relative_humidity_2m,
      precipitation: currentRaw.precipitation,
      windspeed: currentRaw.wind_speed_10m ?? currentWeatherRaw.windspeed ?? 0,
      winddirection: currentWeatherRaw.winddirection ?? 0,
      is_day: currentWeatherRaw.is_day ?? 1,
      weathercode: currentRaw.weather_code ?? currentWeatherRaw.weathercode ?? 0,
    };

    return {
      latitude: data.latitude,
      longitude: data.longitude,
      elevation: data.elevation ?? elevation ?? 0,
      timezone: data.timezone,
      timezone_abbreviation: data.timezone_abbreviation,
      current_weather,
      daily: data.daily,
      hourly: data.hourly,
      location,
    };
  } catch (error) {
    console.error('Failed to fetch weather forecast:', error);
    throw error;
  }
}

export async function reverseGeocode(latitude: number, longitude: number): Promise<LocationResult> {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;

  try {
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();

      // Extract city (or locality), principalSubdivision (state), and countryName from response
      const city = data.city || data.locality || data.principalSubdivision || '';
      const admin1 = data.principalSubdivision || '';
      const country = data.countryName || '';
      const country_code = data.countryCode || '';

      // Build full resolved location string e.g. "Bengaluru, Karnataka, India"
      const locationParts = [city, admin1, country].filter(Boolean);
      // Filter unique parts while preserving order
      const uniqueParts = locationParts.filter((val, index) => locationParts.indexOf(val) === index);
      const fullName = uniqueParts.join(', ') || 'Current Location';

      return {
        id: Date.now(),
        name: fullName,
        latitude,
        longitude,
        country,
        country_code,
        admin1,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto',
      };
    }
  } catch (error) {
    console.error('Reverse geocoding fetch error:', error);
  }

  return {
    id: Date.now(),
    name: 'Current Location',
    latitude,
    longitude,
    country: 'Local Position',
    country_code: 'GPS',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto',
  };
}
