import React from 'react';
import {
  Brain,
  Umbrella,
  Wind,
  Sun,
  ThermometerSnowflake,
  Snowflake,
  ShieldAlert,
  Zap,
  Sparkles,
  Activity,
  Shirt,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { WeatherData, RecommendationItem } from '../types';
import {
  generatePlanningRecommendations,
  calculateFitnessScore,
  getOutfitRecommendation,
} from '../utils/intelligenceEngine';

interface SmartIntelligenceCardProps {
  data: WeatherData;
}

export const SmartIntelligenceCard: React.FC<SmartIntelligenceCardProps> = ({ data }) => {
  const recommendations = generatePlanningRecommendations(data);
  const fitness = calculateFitnessScore(data);
  const outfit = getOutfitRecommendation(data);

  // Icon selector for recommendation items
  const renderIcon = (iconName: string, type: string) => {
    const iconClass = `w-5 h-5 shrink-0 ${
      type === 'warning'
        ? 'text-rose-400'
        : type === 'caution'
        ? 'text-amber-400'
        : type === 'positive'
        ? 'text-emerald-400'
        : 'text-blue-400'
    }`;

    switch (iconName) {
      case 'Umbrella':
        return <Umbrella className={iconClass} />;
      case 'Wind':
        return <Wind className={iconClass} />;
      case 'Sun':
        return <Sun className={iconClass} />;
      case 'ThermometerSnowflake':
        return <ThermometerSnowflake className={iconClass} />;
      case 'Snowflake':
        return <Snowflake className={iconClass} />;
      case 'ShieldAlert':
        return <ShieldAlert className={iconClass} />;
      case 'Zap':
        return <Zap className={iconClass} />;
      default:
        return <Sparkles className={iconClass} />;
    }
  };

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'warning':
        return 'bg-rose-500/10 border-rose-500/30 text-rose-200';
      case 'caution':
        return 'bg-amber-500/10 border-amber-500/30 text-amber-200';
      case 'positive':
        return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200';
      default:
        return 'bg-blue-500/10 border-blue-500/30 text-blue-200';
    }
  };

  return (
    <div className="w-full bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden mb-6">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Section Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg shadow-indigo-500/20 text-white">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Planning Recommendations
            </h2>
            <p className="text-xs text-slate-400">
              Automated weather intelligence & activity guidance
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Weather Intelligence Engine
        </span>
      </div>

      {/* Primary Planning Recommendation Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {recommendations.map((item: RecommendationItem) => (
          <div
            key={item.id}
            className={`p-4 rounded-2xl border transition-all hover:scale-[1.01] ${getTypeStyle(
              item.type
            )} flex flex-col justify-between`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  {renderIcon(item.icon, item.type)}
                  <h3 className="font-bold text-sm sm:text-base text-white">
                    {item.title}
                  </h3>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900/60 border border-slate-700 text-slate-300">
                  {item.category}
                </span>
              </div>

              <p className="text-xs sm:text-sm font-medium mb-2 leading-relaxed">
                {item.message}
              </p>
            </div>

            {item.actionableTip && (
              <div className="mt-2 pt-2 border-t border-slate-800/60 text-xs text-slate-400 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>{item.actionableTip}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Extra Intelligence Cards: Outdoor Activity Score & Outfit Advisor */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
        {/* Fitness / Activity Rating */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 flex items-start gap-3.5">
          <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Outdoor Fitness Score:</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {fitness.score} / 10 • {fitness.rating}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {fitness.summary}
            </p>
          </div>
        </div>

        {/* Outfit Recommendation */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 flex items-start gap-3.5">
          <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400 shrink-0">
            <Shirt className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Suggested Attire:</span>
            <p className="text-xs font-semibold text-slate-200 mt-0.5">
              {outfit.outfit}
            </p>
            {outfit.accessories.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {outfit.accessories.map((acc, i) => (
                  <span
                    key={i}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700"
                  >
                    + {acc}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
