import { KPIGrid, type KPIGridProps } from "@/shared/components/ui/kpi";
import useWorkoutPlanKPI, {
  type UseWorkoutPlanKPIOptions,
} from "../hooks/use-workout-plan.kpi";

export interface WorkoutPlanKPIProps extends UseWorkoutPlanKPIOptions {
  columns?: KPIGridProps["columns"];
  className?: string;
}

const WorkoutPlanKPI = ({
  columns = 4,
  className = "",
  ...options
}: WorkoutPlanKPIProps = {}) => {
  const { kpiData } = useWorkoutPlanKPI(options);

  return <KPIGrid items={kpiData} columns={columns} className={className} />;
};

export default WorkoutPlanKPI;
