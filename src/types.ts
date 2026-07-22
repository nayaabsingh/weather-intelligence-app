export type UnitSystem = 'metric' | 'imperial';

export interface LocationResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
  timezone?: string;
  population?: number;
}

export interface CurrentWeather {
  time: string;
  interval?: number;
  temperature: number;
  apparent_temperature?: number;
  relative_humidity_2m?: number;
  precipitation?: number;
  windspeed: number;
  winddirection: number;
  is_day: number;
  weathercode: number;
}

export interface DailyForecast {
  time: string[];
  weathercode: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_sum: number[];
  windspeed_10m_max: number[];
  uv_index_max?: number[];
  sunrise?: string[];
  sunset?: string[];
}

export interface HourlyForecast {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  weathercode: number[];
  windspeed_10m: number[];
  precipitation_probability?: number[];
}

export interface WeatherData {
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
  timezone_abbreviation?: string;
  current_weather: CurrentWeather;
  daily: DailyForecast;
  hourly?: HourlyForecast;
  location: LocationResult;
}

export type RecommendationType = 'warning' | 'positive' | 'caution' | 'info';

export interface RecommendationItem {
  id: string;
  title: string;
  message: string;
  type: RecommendationType;
  category: 'rain' | 'wind' | 'temp' | 'snow' | 'uv' | 'general';
  icon: string;
  actionableTip?: string;
}

export interface FitnessScore {
  score: number; // 0 to 10
  rating: 'Excellent' | 'Good' | 'Moderate' | 'Poor';
  summary: string;
}

export interface WmoCondition {
  code: number;
  label: string;
  iconName: string;
  themeCategory: 'clear' | 'cloudy' | 'rain' | 'snow' | 'thunder' | 'fog';
  description: string;
}
