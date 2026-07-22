import { UnitSystem } from '../types';

export function formatTemp(tempInCelsius: number, unit: UnitSystem): { val: number; formatted: string } {
  if (unit === 'imperial') {
    const fahrenheit = Math.round((tempInCelsius * 9) / 5 + 32);
    return { val: fahrenheit, formatted: `${fahrenheit}°F` };
  }
  const celsius = Math.round(tempInCelsius);
  return { val: celsius, formatted: `${celsius}°C` };
}

export function formatSpeed(speedKmh: number, unit: UnitSystem): { val: number; formatted: string } {
  if (unit === 'imperial') {
    const mph = Math.round(speedKmh * 0.621371);
    return { val: mph, formatted: `${mph} mph` };
  }
  const kmh = Math.round(speedKmh);
  return { val: kmh, formatted: `${kmh} km/h` };
}

export function formatPrecipitation(mm: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    const inches = (mm * 0.0393701).toFixed(2);
    return `${inches} in`;
  }
  return `${mm.toFixed(1)} mm`;
}

export function formatWindDirection(degree: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degree / 22.5) % 16;
  return directions[index] || 'N';
}

export function formatCoordinates(latitude: number, longitude: number): string {
  const latStr = `${Math.abs(latitude).toFixed(2)}° ${latitude >= 0 ? 'N' : 'S'}`;
  const lonStr = `${Math.abs(longitude).toFixed(2)}° ${longitude >= 0 ? 'E' : 'W'}`;
  return `${latStr}, ${lonStr}`;
}

export function formatExactCoordinates(latitude: number, longitude: number): string {
  return `Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`;
}

export function formatLocalTimeInZone(timeZone?: string, date: Date = new Date()): string {
  try {
    const tz = timeZone && timeZone !== 'auto' ? timeZone : Intl.DateTimeFormat().resolvedOptions().timeZone;
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(date);
  } catch (e) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
  }
}

export function formatLocalDateInZone(timeZone?: string, date: Date = new Date()): string {
  try {
    const tz = timeZone && timeZone !== 'auto' ? timeZone : Intl.DateTimeFormat().resolvedOptions().timeZone;
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  } catch (e) {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }
}

export function formatDateDayName(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  const today = new Date();
  if (date.toDateString() === today.toDateString()) {
    return 'Today';
  }
  
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatTimeHour(timeStr: string): string {
  if (timeStr && timeStr.includes('T')) {
    return formatISOHour(timeStr);
  }
  const date = new Date(timeStr);
  if (isNaN(date.getTime())) return timeStr;
  return date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
}

export function formatISOHour(isoStr: string): string {
  if (!isoStr || !isoStr.includes('T')) return isoStr;
  const timePart = isoStr.split('T')[1];
  const hourNum = parseInt(timePart.split(':')[0], 10);
  if (isNaN(hourNum)) return isoStr;
  const ampm = hourNum >= 12 ? 'PM' : 'AM';
  const hour12 = hourNum % 12 === 0 ? 12 : hourNum % 12;
  return `${hour12} ${ampm}`;
}

export function formatISODateLabel(isoStr: string): string {
  if (!isoStr || !isoStr.includes('T')) return '';
  const datePart = isoStr.split('T')[0]; // "2026-07-22"
  const parts = datePart.split('-').map(Number);
  if (parts.length !== 3) return datePart;
  const [year, month, day] = parts;
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
