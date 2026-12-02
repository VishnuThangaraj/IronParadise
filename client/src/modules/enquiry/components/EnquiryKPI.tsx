import { useMemo } from "react";
import {
  LuInbox,
  LuClock,
  LuCircleCheck,
  LuCalendar,
} from "react-icons/lu";

import { KPIGrid, type KPICardProps } from "@/shared/components/ui/kpi";
import type { EnquiryData } from "../types/enquiry.types";

export interface EnquiryKPIProps {
  enquiries: EnquiryData[];
  loading?: boolean;
}

const EnquiryKPI = ({ enquiries, loading = false }: EnquiryKPIProps) => {
  const total = enquiries.length;
  const pending = useMemo(
    () => enquiries.filter((e) => !e.replied).length,
    [enquiries],
  );
  const replied = useMemo(
    () => enquiries.filter((e) => e.replied).length,
    [enquiries],
  );
  const todayCount = useMemo(() => {
    const today = new Date().toDateString();
    return enquiries.filter((e) => {
      if (!e.createdAt) return false;
      return new Date(e.createdAt).toDateString() === today;
    }).length;
  }, [enquiries]);

  const kpiData: KPICardProps[] = useMemo(() => {
    return [
      {
        id: "total-enquiries",
        title: "Total Enquiries",
        value: loading ? "..." : String(total),
        icon: LuInbox,
        color: "blue",
      },
      {
        id: "pending-enquiries",
        title: "Pending Enquiries",
        value: loading ? "..." : String(pending),
        icon: LuClock,
        color: "amber",
      },
      {
        id: "replied-enquiries",
        title: "Replied Enquiries",
        value: loading ? "..." : String(replied),
        icon: LuCircleCheck,
        color: "emerald",
      },
      {
        id: "today-enquiries",
        title: "Today's Enquiries",
        value: loading ? "..." : String(todayCount),
        icon: LuCalendar,
        color: "violet",
      },
    ];
  }, [loading, total, pending, replied, todayCount]);

  return <KPIGrid items={kpiData} columns={4} />;
};

export default EnquiryKPI;
