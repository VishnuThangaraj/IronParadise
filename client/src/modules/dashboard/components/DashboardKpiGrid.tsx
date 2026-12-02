import { useNavigate } from "react-router-dom";
import {
  LuUsers,
  LuDumbbell,
  LuCalendarCheck2,
  LuWallet,
  LuMessageSquare,
  LuPartyPopper,
} from "react-icons/lu";
import KPICard from "@/shared/components/ui/kpi/KPICard";
import type { DashboardKPIs } from "../types/dashboard.types";

interface DashboardKpiGridProps {
  kpis: DashboardKPIs;
  className?: string;
}

export const DashboardKpiGrid = ({
  kpis,
  className = "",
}: DashboardKpiGridProps) => {
  const navigate = useNavigate();

  const formatCurrency = (val: number) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
    return `₹${val.toLocaleString()}`;
  };

  const cards = [
    {
      id: "kpi-members",
      title: "Active Members",
      value: kpis.activeMembers.toLocaleString(),
      icon: LuUsers,
      color: "indigo" as const,
      onClick: () => navigate("/member/list"),
    },
    {
      id: "kpi-trainers",
      title: "Active Trainers",
      value: kpis.activeTrainers.toLocaleString(),
      icon: LuDumbbell,
      color: "violet" as const,
      onClick: () => navigate("/trainer/list"),
    },
    {
      id: "kpi-attendance",
      title: "Today's Attendance",
      value: kpis.todayAttendance.toLocaleString(),
      icon: LuCalendarCheck2,
      color: "emerald" as const,
      onClick: () => navigate("/attendance"),
    },
    {
      id: "kpi-revenue",
      title: "Revenue Collected",
      value: formatCurrency(kpis.totalRevenueCollected),
      icon: LuWallet,
      color: "amber" as const,
      onClick: () => navigate("/member/payments"),
    },
    {
      id: "kpi-enquiries",
      title: "Pending Inquiries",
      value: kpis.pendingEnquiries.toLocaleString(),
      icon: LuMessageSquare,
      color: "cyan" as const,
      onClick: () => navigate("/enquiry"),
    },
    {
      id: "kpi-events",
      title: "Active Events",
      value: kpis.activeEvents.toLocaleString(),
      icon: LuPartyPopper,
      color: "rose" as const,
      onClick: () => navigate("/events"),
    },
  ];

  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 w-full ${className}`}
    >
      {cards.map((card) => (
        <KPICard
          key={card.id}
          title={card.title}
          value={card.value}
          icon={card.icon}
          color={card.color}
          onClick={card.onClick}
          className="cursor-pointer"
        />
      ))}
    </div>
  );
};

export default DashboardKpiGrid;
