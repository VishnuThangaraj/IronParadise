import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LuActivity,
  LuLogIn,
  LuUsers,
  LuDumbbell,
  LuClock,
} from "react-icons/lu";
import type { KPICardProps } from "@/shared/components/ui/kpi";
import { getDailyAttendanceStats } from "../api/attendance.api";
import type { AttendanceStats } from "../types/attendance.types";

export interface UseAttendanceKPIOptions {
  date?: string;
  refetchInterval?: number;
  enabled?: boolean;
}

export const attendanceKPIKeys = {
  all: ["attendance-kpi"] as const,
  daily: (date?: string) =>
    [...attendanceKPIKeys.all, date ? { date } : "today"] as const,
};

const formatDuration = (minutes: number): string => {
  if (!minutes || minutes < 1) return "0 mins";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"}`;
  const hrs = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  if (remainingMins === 0) return `${hrs} hr${hrs === 1 ? "" : "s"}`;
  return `${hrs} hr${hrs === 1 ? "" : "s"} ${remainingMins} min${remainingMins === 1 ? "" : "s"}`;
};

export const useAttendanceKPI = (options: UseAttendanceKPIOptions = {}) => {
  const { date, refetchInterval, enabled = true } = options;

  const {
    data: stats,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery<AttendanceStats, Error>({
    queryKey: attendanceKPIKeys.daily(date),
    queryFn: () => getDailyAttendanceStats(date),
    refetchInterval,
    enabled,
  });

  const totalToday = stats?.totalToday ?? 0;
  const activeNow = stats?.activeNow ?? 0;
  const membersToday = stats?.membersToday ?? 0;
  const trainersToday = stats?.trainersToday ?? 0;
  const avgDurationMinutes = stats?.avgDurationMinutes ?? 0;

  const kpiData: KPICardProps[] = useMemo(() => {
    return [
      {
        id: "active-now",
        title: "In Gym Now",
        value: isLoading ? "..." : String(activeNow),
        icon: LuActivity,
        color: "emerald",
      },
      {
        id: "total-today",
        title: "Total Check-Ins",
        value: isLoading ? "..." : String(totalToday),
        icon: LuLogIn,
        color: "blue",
      },
      {
        id: "members-today",
        title: "Members Today",
        value: isLoading ? "..." : String(membersToday),
        icon: LuUsers,
        color: "indigo",
      },
      {
        id: "trainers-today",
        title: "Trainers On Duty",
        value: isLoading ? "..." : String(trainersToday),
        icon: LuDumbbell,
        color: "amber",
      },
      {
        id: "avg-duration",
        title: "Avg. Workout Time",
        value: isLoading ? "..." : formatDuration(avgDurationMinutes),
        icon: LuClock,
        color: "violet",
      },
    ];
  }, [
    isLoading,
    activeNow,
    totalToday,
    membersToday,
    trainersToday,
    avgDurationMinutes,
  ]);

  return {
    stats,
    isLoading,
    isFetching,
    error,
    refetch,
    totalToday,
    activeNow,
    membersToday,
    trainersToday,
    avgDurationMinutes,
    kpiData,
  };
};

export default useAttendanceKPI;
