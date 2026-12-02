import { useNavigate } from "react-router-dom";
import {
  LuUserPlus,
  LuCalendarCheck2,
  LuDumbbell,
  LuCirclePlus,
  LuUtensils,
  LuCreditCard,
  LuShieldCheck,
  LuAward,
  LuArrowUpRight,
} from "react-icons/lu";
import Container from "@/shared/components/ui/containers/Container";

interface QuickActionsWidgetProps {
  className?: string;
}

export const QuickActionsWidget = ({ className = "" }: QuickActionsWidgetProps) => {
  const navigate = useNavigate();

  const actions = [
    {
      label: "Add Member",
      desc: "Enroll new fitness client",
      icon: LuUserPlus,
      path: "/member/add",
      iconColor:
        "bg-blue-50 text-blue-600 border-blue-200/60 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 dark:group-hover:bg-blue-500 dark:group-hover:border-blue-500",
    },
    {
      label: "Attendance Kiosk",
      desc: "Live check-in console",
      icon: LuCalendarCheck2,
      path: "/attendance",
      iconColor:
        "bg-emerald-50 text-emerald-600 border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 dark:group-hover:bg-emerald-500 dark:group-hover:border-emerald-500",
    },
    {
      label: "Add Trainer",
      desc: "Onboard coaching staff",
      icon: LuShieldCheck,
      path: "/trainer/add",
      iconColor:
        "bg-sky-50 text-sky-600 border-sky-200/60 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/20 group-hover:bg-sky-600 group-hover:text-white group-hover:border-sky-600 dark:group-hover:bg-sky-500 dark:group-hover:border-sky-500",
    },
    {
      label: "Record Payment",
      desc: "Collect dues & track fees",
      icon: LuCreditCard,
      path: "/payment",
      iconColor:
        "bg-amber-50 text-amber-600 border-amber-200/60 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600 dark:group-hover:bg-amber-500 dark:group-hover:border-amber-500",
    },
    {
      label: "New Workout Plan",
      desc: "Build training routine",
      icon: LuDumbbell,
      path: "/plan/workout/add",
      iconColor:
        "bg-orange-50 text-orange-600 border-orange-200/60 dark:bg-orange-500/10 dark:text-orange-400 dark:border-orange-500/20 group-hover:bg-orange-600 group-hover:text-white group-hover:border-orange-600 dark:group-hover:bg-orange-500 dark:group-hover:border-orange-500",
    },
    {
      label: "New Diet Plan",
      desc: "Structure nutrition regimen",
      icon: LuUtensils,
      path: "/plan/diet/add",
      iconColor:
        "bg-teal-50 text-teal-600 border-teal-200/60 dark:bg-teal-500/10 dark:text-teal-400 dark:border-teal-500/20 group-hover:bg-teal-600 group-hover:text-white group-hover:border-teal-600 dark:group-hover:bg-teal-500 dark:group-hover:border-teal-500",
    },
    {
      label: "Create Event",
      desc: "Workshops & challenges",
      icon: LuCirclePlus,
      path: "/events",
      iconColor:
        "bg-rose-50 text-rose-600 border-rose-200/60 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20 group-hover:bg-rose-600 group-hover:text-white group-hover:border-rose-600 dark:group-hover:bg-rose-500 dark:group-hover:border-rose-500",
    },
    {
      label: "Membership Plans",
      desc: "Configure tiers & pricing",
      icon: LuAward,
      path: "/membership/list",
      iconColor:
        "bg-cyan-50 text-cyan-600 border-cyan-200/60 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20 group-hover:bg-cyan-600 group-hover:text-white group-hover:border-cyan-600 dark:group-hover:bg-cyan-500 dark:group-hover:border-cyan-500",
    },
  ];

  return (
    <Container
      variant="secondary"
      className={`w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col justify-between ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Quick Operations
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Direct shortcuts to frequent management actions
            </p>
          </div>
        </div>
      </div>

      {/* Grid of actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 mt-3.5">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.label}
              onClick={() => navigate(act.path)}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/40 hover:bg-white dark:hover:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700 text-left transition-all duration-200 shadow-xs hover:shadow-sm cursor-pointer group active:scale-[0.99]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-all duration-200 shadow-xs ${act.iconColor}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate group-hover:text-slate-950 dark:group-hover:text-white transition-colors">
                    {act.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {act.desc}
                  </p>
                </div>
              </div>

              <LuArrowUpRight className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-2" />
            </button>
          );
        })}
      </div>
    </Container>
  );
};

export default QuickActionsWidget;
