import { useMemo } from "react";
import { useSelector } from "react-redux";
import {
  LuCrown,
  LuCircleCheck,
  LuIndianRupee,
  LuSparkles,
} from "react-icons/lu";
import type { KPICardProps } from "@/shared/components/ui/kpi";
import {
  selectMembershipPlans,
  selectMembershipPlanLoading,
} from "../redux/membership-plan.selector";
import type { MembershipPlan } from "../types/membership-plan.types";

export interface UseMembershipPlanKPIOptions {
  plans?: MembershipPlan[];
  loading?: boolean;
}

const useMembershipPlanKPI = (options: UseMembershipPlanKPIOptions = {}) => {
  const reduxPlans = useSelector(selectMembershipPlans);
  const reduxLoading = useSelector(selectMembershipPlanLoading);

  const plans = options.plans ?? reduxPlans;
  const loading = options.loading ?? reduxLoading;

  const totalPlans = plans.length;
  const activePlans = useMemo(
    () => plans.filter((plan) => plan.isActive),
    [plans],
  );
  const activePlansCount = activePlans.length;

  const thisMonthPlansCount = useMemo(() => {
    const now = new Date();
    return plans.filter((plan) => {
      if (!plan.createdAt) return false;
      const createdDate = new Date(plan.createdAt);
      return (
        createdDate.getMonth() === now.getMonth() &&
        createdDate.getFullYear() === now.getFullYear()
      );
    }).length;
  }, [plans]);

  const activeRate =
    totalPlans > 0 ? Math.round((activePlansCount / totalPlans) * 100) : 0;

  const { avgMonthlyCost, minMonthly, maxMonthly } = useMemo(() => {
    const targetPlans = activePlansCount > 0 ? activePlans : plans;
    const monthlyPrices = targetPlans.map((plan) =>
      plan.durationMonths > 0
        ? Math.round(plan.price / plan.durationMonths)
        : plan.price,
    );

    const avg =
      monthlyPrices.length > 0
        ? Math.round(
            monthlyPrices.reduce((sum, price) => sum + price, 0) /
              monthlyPrices.length,
          )
        : 0;

    const min = monthlyPrices.length > 0 ? Math.min(...monthlyPrices) : 0;
    const max = monthlyPrices.length > 0 ? Math.max(...monthlyPrices) : 0;

    return { avgMonthlyCost: avg, minMonthly: min, maxMonthly: max };
  }, [plans, activePlans, activePlansCount]);

  const popularPlan = useMemo(() => {
    if (plans.length === 0) return null;
    const pool = activePlans.length > 0 ? activePlans : plans;
    const annualPlan = pool.find((p) => p.durationMonths === 12);
    if (annualPlan) return annualPlan;
    return [...pool].sort(
      (a, b) =>
        (b.features?.length || 0) - (a.features?.length || 0) ||
        b.durationMonths - a.durationMonths,
    )[0];
  }, [plans, activePlans]);

  const kpiData: KPICardProps[] = useMemo(() => {
    const isLoading = loading && totalPlans === 0;

    return [
      {
        id: "total-plans",
        title: "Total Plans",
        value: isLoading ? "..." : String(totalPlans),
        icon: LuCrown,
        color: "blue",
      },
      {
        id: "active-plans",
        title: "Active Plans",
        value: isLoading ? "..." : String(activePlansCount),
        icon: LuCircleCheck,
        color: "emerald",
      },
      {
        id: "avg-price",
        title: "Avg. Monthly Cost",
        value: isLoading ? "..." : `₹${avgMonthlyCost.toLocaleString("en-IN")}`,
        icon: LuIndianRupee,
        color: "indigo",
      },
      {
        id: "popular-tier",
        title: "Most Popular",
        value: isLoading ? "..." : (popularPlan?.planName ?? "None"),
        icon: LuSparkles,
        color: "amber",
      },
    ];
  }, [loading, totalPlans, activePlansCount, avgMonthlyCost, popularPlan]);

  return {
    plans,
    loading,
    totalPlans,
    activePlansCount,
    activeRate,
    avgMonthlyCost,
    minMonthly,
    maxMonthly,
    popularPlan,
    thisMonthPlansCount,
    kpiData,
  };
};

export default useMembershipPlanKPI;

