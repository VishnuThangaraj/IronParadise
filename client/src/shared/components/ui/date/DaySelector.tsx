import Container from "../containers/Container";
import weekDays, { type WeekDay } from "./constants/week-days";

export interface DaySelectorProps {
  activeDay: WeekDay;
  onSelectDay: (day: WeekDay) => void;
}

const DaySelector = ({ activeDay, onSelectDay }: DaySelectorProps) => {
  return (
    <Container
      variant="secondary"
      className="p-1.5! shadow-xs flex flex-wrap gap-1.5 rounded-2xl! select-none"
    >
      {weekDays.map((day) => {
        const isActive = activeDay === day;
        return (
          <button
            key={day}
            type="button"
            onClick={() => onSelectDay(day)}
            className={`flex-1 min-w-17.5 py-2 px-3 text-[12px] font-bold rounded-xl transition-all duration-200 capitalize cursor-pointer border ${
              isActive
                ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border-indigo-200 dark:border-indigo-400/35 shadow-xs"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/60"
            }`}
          >
            {day.slice(0, 3)}
          </button>
        );
      })}
    </Container>
  );
};

export default DaySelector;
