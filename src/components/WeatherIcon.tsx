import React from 'react';
import {
  Sun,
  SunDim,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  Snowflake,
  CloudLightning,
  HelpCircle,
} from 'lucide-react';
import { getWmoCondition } from '../utils/wmoCodes';

interface WeatherIconProps {
  code: number;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ code, className = 'w-8 h-8', size }) => {
  const condition = getWmoCondition(code);
  const iconProps = { className, ...(size ? { size } : {}) };

  switch (condition.iconName) {
    case 'Sun':
      return <Sun {...iconProps} className={`${className} text-amber-400 animate-pulse-slow`} />;
    case 'SunDim':
      return <SunDim {...iconProps} className={`${className} text-amber-300`} />;
    case 'CloudSun':
      return <CloudSun {...iconProps} className={`${className} text-amber-300`} />;
    case 'Cloud':
      return <Cloud {...iconProps} className={`${className} text-slate-300`} />;
    case 'CloudFog':
      return <CloudFog {...iconProps} className={`${className} text-slate-400`} />;
    case 'CloudDrizzle':
      return <CloudDrizzle {...iconProps} className={`${className} text-sky-400`} />;
    case 'CloudRain':
      return <CloudRain {...iconProps} className={`${className} text-blue-400`} />;
    case 'CloudRainWind':
      return <CloudRainWind {...iconProps} className={`${className} text-indigo-400`} />;
    case 'CloudSnow':
      return <CloudSnow {...iconProps} className={`${className} text-cyan-200`} />;
    case 'Snowflake':
      return <Snowflake {...iconProps} className={`${className} text-sky-200 animate-spin-slow`} />;
    case 'CloudLightning':
      return <CloudLightning {...iconProps} className={`${className} text-amber-500`} />;
    default:
      return <HelpCircle {...iconProps} className={`${className} text-slate-400`} />;
  }
};
