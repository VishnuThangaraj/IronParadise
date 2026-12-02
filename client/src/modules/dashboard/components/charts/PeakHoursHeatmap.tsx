import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { PeakHourPoint } from "../../types/dashboard.types";

interface PeakHoursHeatmapProps {
  data: PeakHourPoint[];
  className?: string;
}

export const PeakHoursHeatmap = ({
  data = [],
  className = "",
}: PeakHoursHeatmapProps) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex h-full min-h-48 items-center justify-center text-sm text-slate-400 dark:text-slate-500">
        No peak hour data available
      </div>
    );
  }

  const maxCount = Math.max(...data.map((d) => d.count), 5);
  const gridTicks = [0, 0.33, 0.66, 1];
  const hoveredHour = hoveredIdx !== null ? data[hoveredIdx] : null;
  const gridColsStyle = {
    gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
  };

  return (
    <div
      className={`flex flex-col justify-between h-full w-full select-none ${className}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Peak Gym Activity Hours
          </span>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            Typical hourly check-in distribution (6 AM – 10 PM)
          </p>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-xs bg-indigo-200 dark:bg-slate-700" />
            <span>Low</span>
          </div>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500 dark:bg-indigo-400" />
            <span>Medium</span>
          </div>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 dark:bg-amber-400" />
            <span>Peak Rush</span>
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="relative flex-1 flex flex-col justify-end pt-10 pb-1">
        <div className="flex items-stretch gap-2">
          {/* Y-axis ticks */}
          <div className="flex flex-col shrink-0 w-7" aria-hidden="true">
            <div className="relative h-40 sm:h-44">
              {gridTicks.map((ratio, i) => (
                <span
                  key={i}
                  style={{ bottom: `${ratio * 100}%` }}
                  className="absolute right-0 translate-y-1/2 text-[9px] text-slate-400 dark:text-slate-500 font-mono font-medium leading-none tabular-nums"
                >
                  {Math.round(ratio * maxCount)}
                </span>
              ))}
            </div>
            <div className="mt-2 h-3.5" />
          </div>

          {/* Plot & X-axis */}
          <div className="relative flex-1 min-w-0">
            {/* Bar plot area */}
            <div className="relative h-40 sm:h-44">
              {/* Floating Tooltip */}
              <AnimatePresence>
                {hoveredHour && hoveredIdx !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.95 }}
                    transition={{ duration: 0.12 }}
                    style={{
                      left: `${Math.min(
                        Math.max(((hoveredIdx + 0.5) / data.length) * 100, 18),
                        82,
                      )}%`,
                    }}
                    className="absolute bottom-full mb-2 -translate-x-1/2 z-20 pointer-events-none whitespace-nowrap"
                  >
                    <div className="rounded-xl border border-slate-200/80 bg-white/95 px-3 py-1.5 shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 text-center">
                      <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
                        {hoveredHour.label}:
                      </span>{" "}
                      <span className="text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">
                        {hoveredHour.count} check-ins
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Horizontal gridlines */}
              <div
                className="absolute inset-0 pointer-events-none"
                aria-hidden="true"
              >
                {gridTicks.map((ratio, i) => (
                  <div
                    key={i}
                    style={{ bottom: `${ratio * 100}%` }}
                    className={`absolute inset-x-0 ${
                      ratio === 0
                        ? "border-b border-slate-200/90 dark:border-slate-800"
                        : "border-b border-dashed border-slate-200/80 dark:border-slate-800/80"
                    }`}
                  />
                ))}
              </div>

              {/* Histogram bars */}
              <div
                className="relative z-10 grid h-full items-end gap-1 sm:gap-1.5"
                style={gridColsStyle}
              >
                {data.map((item, idx) => {
                  const heightPct = Math.max(
                    Math.round((item.count / maxCount) * 100),
                    8,
                  );
                  const isPeak = item.count >= maxCount * 0.75;
                  const isMedium = item.count >= maxCount * 0.4 && !isPeak;

                  const barColor = isPeak
                    ? "bg-amber-500 dark:bg-amber-400 shadow-xs shadow-amber-500/30"
                    : isMedium
                      ? "bg-indigo-500 dark:bg-indigo-400"
                      : "bg-indigo-200 dark:bg-slate-700";

                  const isHovered = hoveredIdx === idx;

                  return (
                    <div
                      key={item.hour ?? idx}
                      className="relative flex h-full w-full items-end justify-center cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                    >
                      {isHovered && (
                        <div className="absolute inset-y-0 inset-x-0.5 rounded-t-md bg-slate-100/70 dark:bg-slate-800/40 pointer-events-none" />
                      )}
                      <motion.div
                        style={{ height: `${heightPct}%` }}
                        className={`relative z-10 w-full max-w-[20px] rounded-t-md transition-colors duration-200 ${barColor} ${
                          isHovered
                            ? "ring-2 ring-indigo-500/70 dark:ring-indigo-300/80 brightness-105"
                            : ""
                        }`}
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPct}%` }}
                        transition={{ duration: 0.5, delay: idx * 0.02 }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* X-axis time labels */}
            <div className="mt-2 grid gap-1 sm:gap-1.5" style={gridColsStyle}>
              {data.map((item, idx) => {
                const isHovered = hoveredIdx === idx;
                const hideOnMobile = idx % 2 === 1 && !isHovered;

                return (
                  <div
                    key={item.hour ?? idx}
                    className="flex min-w-0 h-3.5 items-center justify-center cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    <span
                      className={`text-[9px] font-medium tracking-tight leading-none whitespace-nowrap tabular-nums transition-colors ${
                        hideOnMobile ? "hidden sm:inline" : "inline"
                      } ${
                        isHovered
                          ? "text-indigo-600 dark:text-indigo-400 font-bold"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {item.label.replace(/\s+/g, "")}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PeakHoursHeatmap;
