import { KPIGrid, type KPIGridProps } from "@/shared/components/ui/kpi";
import useMemberKPI, {
  type UseMemberKPIOptions,
} from "../hooks/use-member.kpi";

export interface MemberKPIProps extends UseMemberKPIOptions {
  columns?: KPIGridProps["columns"];
  className?: string;
}

const MemberKPI = ({
  columns = 4,
  className = "",
  ...options
}: MemberKPIProps = {}) => {
  const { kpiData } = useMemberKPI(options);

  return <KPIGrid items={kpiData} columns={columns} className={className} />;
};

export default MemberKPI;
