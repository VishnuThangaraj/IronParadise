import { useMemo } from "react";
import {
  LuUsers,
  LuUserCheck,
  LuUserPlus,
  LuShieldCheck,
} from "react-icons/lu";
import type { KPICardProps } from "@/shared/components/ui/kpi";
import { useMemberFetch } from "./use-member.fetch";
import type { Member } from "../types/member.types";

export interface UseMemberKPIOptions {
  members?: Member[];
  loading?: boolean;
}

export interface MemberKPIStats {
  totalMembers: number;
  activeMembers: number;
  activeRate: number;
  activePlans: number;
  thisMonthMembers: number;
}

/**
 * Computes aggregate KPI statistics for a list of members.
 */
export const computeMemberKPIStats = (
  members: Member[],
  referenceDate: Date = new Date(),
): MemberKPIStats => {
  const totalMembers = members.length;

  if (totalMembers === 0) {
    return {
      totalMembers: 0,
      activeMembers: 0,
      activeRate: 0,
      activePlans: 0,
      thisMonthMembers: 0,
    };
  }

  let activeMembers = 0;
  let activePlans = 0;
  let thisMonthMembers = 0;

  const refMonth = referenceDate.getMonth();
  const refYear = referenceDate.getFullYear();

  for (const member of members) {
    if (member.isActive) {
      activeMembers += 1;
    }

    if (member.assignment?.status === "ACTIVE") {
      activePlans += 1;
    }

    if (member.createdAt) {
      const parsedDate = new Date(member.createdAt);
      if (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.getMonth() === refMonth &&
        parsedDate.getFullYear() === refYear
      ) {
        thisMonthMembers += 1;
      }
    }
  }

  const activeRate = Math.round((activeMembers / totalMembers) * 100);

  return {
    totalMembers,
    activeMembers,
    activeRate,
    activePlans,
    thisMonthMembers,
  };
};

export const useMemberKPI = (options: UseMemberKPIOptions = {}) => {
  const shouldFetch = options.members === undefined;
  const { data: memberResponse, isLoading: queryLoading } = useMemberFetch(
    undefined,
    { enabled: shouldFetch },
  );

  const members = useMemo(
    () => options.members ?? memberResponse?.data ?? [],
    [options.members, memberResponse?.data],
  );
  const loading = options.loading ?? (shouldFetch ? queryLoading : false);

  const stats = useMemo(() => computeMemberKPIStats(members), [members]);

  const kpiData: KPICardProps[] = useMemo(() => {
    const isLoading = loading && stats.totalMembers === 0;

    return [
      {
        id: "total-members",
        title: "Total Members",
        value: isLoading ? "..." : String(stats.totalMembers),
        icon: LuUsers,
        color: "blue",
      },
      {
        id: "active-members",
        title: "Active Members",
        value: isLoading ? "..." : String(stats.activeMembers),
        icon: LuUserCheck,
        color: "emerald",
      },
      {
        id: "active-plans",
        title: "Active Plans",
        value: isLoading ? "..." : String(stats.activePlans),
        icon: LuShieldCheck,
        color: "indigo",
      },
      {
        id: "new-this-month",
        title: "New This Month",
        value: isLoading ? "..." : String(stats.thisMonthMembers),
        icon: LuUserPlus,
        color: "amber",
      },
    ];
  }, [loading, stats]);

  return {
    members,
    loading,
    ...stats,
    kpiData,
  };
};

export default useMemberKPI;
