import { LuWallet, LuReceipt } from "react-icons/lu";
import Container from "@/shared/components/ui/containers/Container";

export type TrainerPayrollTabKey = "payroll" | "transactions";

export interface TrainerPayrollTabsProps {
  activeTab: TrainerPayrollTabKey;
  onTabChange: (tab: TrainerPayrollTabKey) => void;
  trainersCount?: number;
  transactionsCount?: number;
}

const TrainerPayrollTabs = ({
  activeTab,
  onTabChange,
  trainersCount,
  transactionsCount,
}: TrainerPayrollTabsProps) => {
  const tabs: {
    key: TrainerPayrollTabKey;
    label: string;
    icon: typeof LuWallet;
    count?: number;
  }[] = [
    {
      key: "payroll",
      label: "Staff Salaries & Dues",
      icon: LuWallet,
      count: trainersCount,
    },
    {
      key: "transactions",
      label: "All Transactions & Invoices",
      icon: LuReceipt,
      count:
        typeof transactionsCount === "number" && transactionsCount > 0
          ? transactionsCount
          : undefined,
    },
  ];

  return (
    <Container
      variant="secondary"
      className="w-full! sm:w-fit! max-w-full! mx-0! p-1.5! rounded-2xl! shadow-xs flex items-center gap-1.5 select-none"
      role="tablist"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.key;

        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onTabChange(tab.key)}
            className={`group flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-200 cursor-pointer border ${
              isActive
                ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border-indigo-200 dark:border-indigo-400/35 shadow-xs"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/60"
            }`}
            aria-selected={isActive}
            role="tab"
          >
            <span
              className={`p-1 rounded-lg transition-colors ${
                isActive
                  ? "bg-indigo-500/15 dark:bg-indigo-500/25 text-indigo-600 dark:text-indigo-200"
                  : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
              }`}
            >
              <Icon className="w-4 h-4" />
            </span>

            <span className="truncate">{tab.label}</span>

            {typeof tab.count === "number" && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                  isActive
                    ? "bg-indigo-100/80 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35"
                    : "bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </Container>
  );
};

export default TrainerPayrollTabs;
