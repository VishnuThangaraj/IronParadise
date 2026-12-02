import { useState } from "react";
import { motion } from "motion/react";
import type { PlanDistributionItem } from "../../types/dashboard.types";

interface PlanDistributionChartProps {
  data: PlanDistributionItem[];
  className?: string;
}

type HoverTarget =
  | { source: "chart"; index: number }
  | { source: "list"; index: number }
  | null;

const OTHERS_COLOR = "#8b5cf6"; // Purple

const PLAN_COLORS = [
  "#6366f1", // Indigo
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#06b6d4", // Cyan
  "#ec4899", // Pink
  OTHERS_COLOR,
];

const aggregateRestItem = (
  id: string,
  rest: PlanDistributionItem[],
  totalCount: number,
): PlanDistributionItem => {
  const count = rest.reduce((acc, curr) => acc + curr.count, 0);
  return {
    planId: id,
    planName: "Others",
    count,
    percentage: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
    durationMonths: 0,
    price: 0,
  };
};

export const PlanDistributionChart = ({
  data = [],
  className = "",
}: PlanDistributionChartProps) => {
  const [hoverTarget, setHoverTarget] = useState<HoverTarget>(null);

  const sortedData = [...data].sort(
    (a, b) => b.count - a.count || a.planName.localeCompare(b.planName),
  );
  const totalSubscriptions = sortedData.reduce(
    (acc, curr) => acc + curr.count,
    0,
  );

  // Chart shows top 5 plans + "Others"
  const chartTop5 = sortedData.slice(0, 5);
  const chartRest = sortedData.slice(5);
  const chartData: PlanDistributionItem[] =
    chartRest.length > 0
      ? [...chartTop5, aggregateRestItem("chart-others", chartRest, totalSubscriptions)]
      : chartTop5;

  // List shows top 3 plans + 4th item as "Others"
  const listTop3 = sortedData.slice(0, 3);
  const listRest = sortedData.slice(3);
  const listItems: Array<
    PlanDistributionItem & {
      color: string;
      percentVal: number;
      otherPlansCount?: number;
    }
  > = [
    ...listTop3.map((item, idx) => ({
      ...item,
      color: PLAN_COLORS[idx % PLAN_COLORS.length],
      percentVal:
        totalSubscriptions > 0
          ? Math.round((item.count / totalSubscriptions) * 100)
          : 0,
    })),
    ...(listRest.length > 0
      ? [
          {
            ...aggregateRestItem("list-others", listRest, totalSubscriptions),
            color: OTHERS_COLOR,
            percentVal: (() => {
              const othersSum = listRest.reduce((acc, c) => acc + c.count, 0);
              return totalSubscriptions > 0
                ? Math.round((othersSum / totalSubscriptions) * 100)
                : 0;
            })(),
            otherPlansCount: listRest.length,
          },
        ]
      : []),
  ];

  // SVG coordinate configuration
  const size = 180;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = chartData.reduce<
    Array<
      PlanDistributionItem & {
        color: string;
        strokeDasharray: string;
        strokeDashoffset: number;
        percentVal: number;
        accumulated: number;
      }
    >
  >((acc, item, index) => {
    const percent =
      totalSubscriptions > 0 ? item.count / totalSubscriptions : 0;
    const prevAccumulated = acc.length > 0 ? acc[acc.length - 1].accumulated : 0;
    const strokeDasharray = `${percent * circumference} ${circumference}`;
    const strokeDashoffset = -prevAccumulated * circumference;
    const color =
      item.planId === "chart-others"
        ? OTHERS_COLOR
        : PLAN_COLORS[index % PLAN_COLORS.length];
    acc.push({
      ...item,
      color,
      strokeDasharray,
      strokeDashoffset,
      percentVal: Math.round(percent * 100),
      accumulated: prevAccumulated + percent,
    });
    return acc;
  }, []);

  const activeCallout =
    hoverTarget?.source === "chart"
      ? segments[hoverTarget.index]
      : hoverTarget?.source === "list"
        ? listItems[hoverTarget.index]
        : null;

  const isSegmentHighlighted = (segIdx: number) => {
    if (!hoverTarget) return false;
    if (hoverTarget.source === "chart") return hoverTarget.index === segIdx;
    if (hoverTarget.index < 3) return hoverTarget.index === segIdx;
    return segIdx >= 3;
  };

  const isListItemHighlighted = (listIdx: number) => {
    if (!hoverTarget) return false;
    if (hoverTarget.source === "list") return hoverTarget.index === listIdx;
    if (hoverTarget.index < 3) return hoverTarget.index === listIdx;
    return listIdx === 3;
  };

  return (
    <div className={`w-full select-none ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Membership Plan Share
          </span>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            Most subscribed membership plans
          </p>
        </div>
        <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
          {totalSubscriptions} Subscriptions
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4">
        {/* Donut graphic with center text */}
        <div className="relative shrink-0 flex items-center justify-center">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90 overflow-visible"
          >
            {/* Background track circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke="currentColor"
              className="text-slate-100 dark:text-slate-800/80"
              strokeWidth={strokeWidth}
            />

            {/* Segments (Top 5 + Others) */}
            {segments.map((seg, i) => {
              if (seg.count === 0) return null;
              return (
                <motion.circle
                  key={seg.planId || i}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={
                    isSegmentHighlighted(i) ? strokeWidth + 4 : strokeWidth
                  }
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                  strokeLinecap="round"
                  className="cursor-pointer transition-all duration-200"
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: seg.strokeDashoffset }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                  onMouseEnter={() =>
                    setHoverTarget({ source: "chart", index: i })
                  }
                  onMouseLeave={() => setHoverTarget(null)}
                />
              );
            })}
          </svg>

          {/* Center Callout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
            {activeCallout ? (
              <motion.div
                key={activeCallout.planId}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.15 }}
              >
                <span className="text-xl font-black text-slate-900 dark:text-slate-100 font-mono">
                  {activeCallout.percentVal}%
                </span>
                <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate max-w-[90px]">
                  {activeCallout.planName}
                </p>
              </motion.div>
            ) : (
              <div>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100 font-mono">
                  {totalSubscriptions}
                </span>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Subscriptions
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Legend listing (Top 3 + Others) */}
        <div className="flex-1 w-full space-y-2">
          {listItems.map((item, i) => {
            const isHovered = isListItemHighlighted(i);
            return (
              <div
                key={item.planId || i}
                onMouseEnter={() =>
                  setHoverTarget({ source: "list", index: i })
                }
                onMouseLeave={() => setHoverTarget(null)}
                className={`flex items-center justify-between p-2 rounded-xl transition-colors cursor-pointer border ${
                  isHovered
                    ? "bg-slate-100/90 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 shadow-xs"
                    : "border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/40"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0 ring-2 ring-white dark:ring-slate-900"
                    style={{ backgroundColor: item.color }}
                  />
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {item.planName}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">
                      {item.otherPlansCount !== undefined
                        ? `${item.otherPlansCount} other ${item.otherPlansCount === 1 ? "plan" : "plans"}`
                        : `${item.durationMonths} ${item.durationMonths === 1 ? "month" : "months"} • ₹${item.price}`}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0 ml-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 font-mono">
                    {item.count}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 ml-1 font-mono">
                    ({item.percentVal}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PlanDistributionChart;
