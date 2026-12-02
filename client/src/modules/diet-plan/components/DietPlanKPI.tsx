import { KPIGrid, type KPIGridProps } from "@/shared/components/ui/kpi";
import useDietPlanKPI, {
  type UseDietPlanKPIOptions,
} from "../hooks/use-diet-plan.kpi";

export interface DietPlanKPIProps extends UseDietPlanKPIOptions {
  columns?: KPIGridProps["columns"];
  className?: string;
}

const DietPlanKPI = ({
  columns = 4,
  className = "",
  ...options
}: DietPlanKPIProps = {}) => {
  const { kpiData } = useDietPlanKPI(options);

  return <KPIGrid items={kpiData} columns={columns} className={className} />;
};

export default DietPlanKPI;
