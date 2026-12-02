import { isValidElement, type ElementType } from "react";
import { LuTrendingDown, LuTrendingUp } from "react-icons/lu";
import Container from "@/shared/components/ui/containers/Container";
import { KPI_COLOR_PRESETS } from "./constants/kpiColors";
import type {
  KPICardColorTheme,
  KPICardProps,
} from "./types/kpi.types";

export const KPICard = ({
  title,
  value,
  subtitle,
  change,
  trend = "neutral",
  icon,
  color = "indigo",
  customColor,
  className = "",
  onClick,
}: KPICardProps) => {
  const baseTheme = KPI_COLOR_PRESETS[color] || KPI_COLOR_PRESETS.indigo;
  const theme: KPICardColorTheme = {
    ...baseTheme,
    ...customColor,
  };

  const renderIcon = () => {
    if (!icon) return null;
    if (isValidElement(icon)) {
      return icon;
    }
    const IconComponent = icon as ElementType;
    return <IconComponent size={18} />;
  };

  return (
    <Container
      variant="secondary"
      className={`w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col justify-between gap-3 transition-all duration-200 hover:shadow-sm ${theme.borderHover} ${onClick ? "cursor-pointer" : ""} ${className}`}
      onClick={onClick}
    >
      {/* Top row: Title & Icon */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {title}
          </span>
          <div className="text-2xl sm:text-[26px] font-semibold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums truncate">
            {value}
          </div>
        </div>

        {icon && (
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${theme.iconBg} ${theme.iconText} shrink-0`}
          >
            {renderIcon()}
          </div>
        )}
      </div>

      {/* Bottom row: Subtitle & Trend badge */}
      {(subtitle || change) && (
        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70 dark:border-slate-800">
          {subtitle ? (
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {subtitle}
            </span>
          ) : (
            <span />
          )}
          {change && (
            <div
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${theme.badgeBg} ${theme.badgeText} shrink-0`}
            >
              {trend === "up" && (
                <LuTrendingUp size={11} className="shrink-0" />
              )}
              {trend === "down" && (
                <LuTrendingDown size={11} className="shrink-0" />
              )}
              <span>{change}</span>
            </div>
          )}
        </div>
      )}
    </Container>
  );
};

export default KPICard;
