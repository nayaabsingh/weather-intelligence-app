import { WeatherData, RecommendationItem, FitnessScore } from '../types';

export function generatePlanningRecommendations(data: WeatherData): RecommendationItem[] {
  const recommendations: RecommendationItem[] = [];
  const current = data.current_weather;
  const temp = current.temperature;
  const wind = current.windspeed;
  const code = current.weathercode;
  
  // Daily precipitation sum or probability
  const todayPrecip = data.daily?.precipitation_sum?.[0] ?? 0;
  const maxUv = data.daily?.uv_index_max?.[0] ?? 0;

  // 1. Rain / Drizzle Check
  // WMO codes 51–67, 80–82
  const isRainCode = (code >= 51 && code <= 67) || (code >= 80 && code <= 82);
  if (isRainCode || todayPrecip > 0.5) {
    recommendations.push({
      id: 'rain-alert',
      title: 'Umbrella Required',
      message: "Rain expected — don't forget an umbrella!",
      type: 'warning',
      category: 'rain',
      icon: 'Umbrella',
      actionableTip: 'Keep a portable umbrella in your bag and waterproof footwear ready.',
    });
  }

  // 2. High Wind Check (>25 km/h)
  if (wind > 25) {
    recommendations.push({
      id: 'wind-alert',
      title: 'High Wind Caution',
      message: 'Windy conditions — secure outdoor items and exercise caution.',
      type: 'caution',
      category: 'wind',
      icon: 'Wind',
      actionableTip: 'Secure patio furniture, trash cans, and take care when cycling or driving light vehicles.',
    });
  }

  // 3. Warm / Clear Check (Temp > 25°C, WMO codes 0–2)
  const isClearCode = code === 0 || code === 1 || code === 2;
  if (temp > 25 && isClearCode) {
    recommendations.push({
      id: 'warm-clear-alert',
      title: 'Ideal Outdoor Weather',
      message: 'Great weather for outdoor activities and sports!',
      type: 'positive',
      category: 'temp',
      icon: 'Sun',
      actionableTip: 'Perfect time for hiking, running, picnics, or outdoor gatherings. Stay hydrated!',
    });
  }

  // 4. Cold Weather Check (Temp < 10°C)
  if (temp < 10) {
    recommendations.push({
      id: 'cold-alert',
      title: 'Chilly Temperatures',
      message: 'Chilly temperatures — wear warm layers.',
      type: 'caution',
      category: 'temp',
      icon: 'ThermometerSnowflake',
      actionableTip: 'Opt for thermal base layers, a fleece jacket, and insulated outerwear.',
    });
  }

  // 5. Snow Check (WMO codes 71–77, 85–86)
  const isSnowCode = (code >= 71 && code <= 77) || (code >= 85 && code <= 86);
  if (isSnowCode) {
    recommendations.push({
      id: 'snow-alert',
      title: 'Snowy Driving Caution',
      message: 'Snowy conditions — drive safely.',
      type: 'warning',
      category: 'snow',
      icon: 'Snowflake',
      actionableTip: 'Allow extra braking distance, clear snow off your windshield, and keep a winter emergency kit.',
    });
  }

  // 6. High UV Index Check (>6)
  if (maxUv >= 6) {
    recommendations.push({
      id: 'uv-alert',
      title: 'High UV Radiation',
      message: `High UV index (${maxUv}) — protect your skin and eyes.`,
      type: 'caution',
      category: 'uv',
      icon: 'ShieldAlert',
      actionableTip: 'Apply broad-spectrum SPF 30+ sunscreen, wear UV-400 sunglasses and a wide-brim hat.',
    });
  }

  // 7. Thunderstorm Check (WMO 95-99)
  if (code >= 95 && code <= 99) {
    recommendations.push({
      id: 'thunder-alert',
      title: 'Thunderstorm Warning',
      message: 'Severe storm activity detected — stay indoors away from windows.',
      type: 'warning',
      category: 'general',
      icon: 'Zap',
      actionableTip: 'Unplug sensitive electronics and avoid metallic structures or tall trees.',
    });
  }

  // Fallback / Moderate baseline if list is empty
  if (recommendations.length === 0) {
    recommendations.push({
      id: 'pleasant-alert',
      title: 'Mild Weather Conditions',
      message: 'Fairly balanced weather today — no major alerts.',
      type: 'info',
      category: 'general',
      icon: 'Sparkles',
      actionableTip: 'Comfortable weather for general outdoor routines and daily commutes.',
    });
  }

  return recommendations;
}

export function calculateFitnessScore(data: WeatherData): FitnessScore {
  const current = data.current_weather;
  const temp = current.temperature;
  const wind = current.windspeed;
  const code = current.weathercode;
  const precip = data.daily?.precipitation_sum?.[0] ?? 0;

  let score = 10;

  // Deductions for rain / wet roads
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) score -= 4;
  else if (precip > 1) score -= 2;

  // Deductions for snow / ice
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) score -= 5;

  // Deductions for thunderstorms
  if (code >= 95) score -= 7;

  // Deductions for extreme temperatures
  if (temp < 0) score -= 3;
  else if (temp < 8) score -= 1;
  else if (temp > 32) score -= 4;
  else if (temp > 28) score -= 2;

  // Deductions for excessive wind
  if (wind > 35) score -= 4;
  else if (wind > 20) score -= 2;

  score = Math.max(1, Math.min(10, score));

  if (score >= 8) {
    return {
      score,
      rating: 'Excellent',
      summary: 'Ideal conditions for outdoor running, cycling, and fitness routines.',
    };
  }
  if (score >= 6) {
    return {
      score,
      rating: 'Good',
      summary: 'Suitable for outdoor activities with minor adjustments.',
    };
  }
  if (score >= 4) {
    return {
      score,
      rating: 'Moderate',
      summary: 'Consider indoor training or light outdoor activities.',
    };
  }
  return {
    score,
    rating: 'Poor',
    summary: 'Indoor workout recommended due to unfavorable weather conditions.',
  };
}

export function getOutfitRecommendation(data: WeatherData): { outfit: string; accessories: string[] } {
  const temp = data.current_weather.temperature;
  const code = data.current_weather.weathercode;
  const wind = data.current_weather.windspeed;

  const accessories: string[] = [];

  if (code >= 51 && code <= 82) accessories.push('Umbrella', 'Waterproof Shoes');
  if (code >= 71 && code <= 86) accessories.push('Warm Beanie', 'Gloves', 'Thermal Scarf');
  if (temp > 22) accessories.push('Sunglasses', 'Sunscreen', 'Water Bottle');
  if (wind > 25) accessories.push('Windbreaker Outerwear');

  let outfit = 'Casual t-shirt and light trousers';

  if (temp <= 0) outfit = 'Heavy winter coat, thermal layers, and insulated boots';
  else if (temp <= 10) outfit = 'Warm jacket, sweater, and warm trousers';
  else if (temp <= 18) outfit = 'Light jacket or cardigan with denim';
  else if (temp <= 25) outfit = 'Comfortable shirt, jeans or chinos';
  else outfit = 'Breathable light clothing, shorts or summer wear';

  return { outfit, accessories };
}
