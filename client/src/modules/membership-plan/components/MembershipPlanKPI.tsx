import { KPIGrid, type KPIGridProps } from "@/shared/components/ui/kpi";
import useMembershipPlanKPI, {
  type UseMembershipPlanKPIOptions,
} from "../hooks/use-membership-plan.kpi";

export interface MembershipPlanKPIProps extends UseMembershipPlanKPIOptions {
  columns?: KPIGridProps["columns"];
  className?: string;
}

const MembershipPlanKPI = ({
  columns = 4,
  className = "",
  ...options
}: MembershipPlanKPIProps = {}) => {
  const { kpiData } = useMembershipPlanKPI(options);

  return <KPIGrid items={kpiData} columns={columns} className={className} />;
};

export default MembershipPlanKPI;

