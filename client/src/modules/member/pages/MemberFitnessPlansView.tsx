import { useMemo, useState } from "react";
import { LuDumbbell, LuSalad, LuCalendar } from "react-icons/lu";

import PageHeader from "@/shared/components/ui/page/PageHeader";
import Container from "@/shared/components/ui/containers/Container";
import Button from "@/shared/components/ui/buttons/Button";
import DaySelector from "@/shared/components/ui/date/DaySelector";
import weekDays, {
  type WeekDay,
} from "@/shared/components/ui/date/constants/week-days";

import ExerciseCard from "@/modules/workout-plan/components/ExerciseCard";
import WorkoutSummaryCard from "@/modules/workout-plan/components/WorkoutSummaryCard";
import MealCard from "@/modules/diet-plan/components/MealCard";
import DayTotals from "@/modules/diet-plan/components/DayTotals";
import { meals } from "@/modules/diet-plan/constants/diet-plan.meals";
import { calculateMacroTotals } from "@/modules/diet-plan/hooks/use-diet-plan";

import { useMemberSelfPlans } from "../hooks/use-member-self-plans";

const getTodayWeekDay = (): WeekDay => {
  const jsDay = new Date().getDay(); // 0 = Sunday .. 6 = Saturday
  return weekDays[(jsDay + 6) % 7] ?? "monday";
};

export const MemberFitnessPlansView = () => {
  const [activeTab, setActiveTab] = useState<"workout" | "diet">("workout");
  const [activeDay, setActiveDay] = useState<WeekDay>(getTodayWeekDay);

  const {
    data: response,
    isLoading,
    isError,
    error,
    refetch,
  } = useMemberSelfPlans();

  const plansData = response?.data;
  const workoutPlan = plansData?.workoutPlan as Record<string, any> | null;
  const dietPlan = plansData?.dietPlan as Record<string, any> | null;

  const formatDate = (isoString?: string | null) => {
    if (!isoString) return "Active Plan";
    const date = new Date(isoString);
    return date.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const currentDayWorkout = workoutPlan?.[activeDay];
  const activeDayExercises = currentDayWorkout?.exercises || [];
  const activeDayTotalSets = activeDayExercises.reduce(
    (acc: number, ex: { sets?: number | string }) => acc + (Number(ex.sets) || 0),
    0,
  );

  const activeTotals = useMemo(
    () => calculateMacroTotals(dietPlan?.[activeDay]),
    [dietPlan, activeDay],
  );

  return (
    <div className="flex flex-col gap-6 w-full pb-10">
      {/* Page Header */}
      <PageHeader
        title="My Fitness & Diet Programs"
        description="Follow your assigned weekly workout split and personalized daily meal strategy."
      />

      {/* Program Validity Banner & Tab Switcher */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Pill Tabs Switcher */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/70 rounded-2xl border border-slate-200/70 dark:border-slate-700/50 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("workout")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "workout"
                ? "bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35 shadow-xs"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-transparent"
            }`}
          >
            <LuDumbbell className="w-4 h-4" />
            <span>Workout Routine</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("diet")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "diet"
                ? "bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35 shadow-xs"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-transparent"
            }`}
          >
            <LuSalad className="w-4 h-4" />
            <span>Diet &amp; Nutrition</span>
          </button>
        </div>

        {/* Assignment Cycle Pill */}
        {plansData?.startDate && plansData?.endDate && (
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-white/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 shadow-2xs">
            <LuCalendar className="w-4 h-4 text-indigo-500 dark:text-indigo-300 shrink-0" />
            <span>
              Cycle:{" "}
              <strong className="font-semibold text-slate-800 dark:text-slate-100">
                {formatDate(plansData.startDate)}
              </strong>{" "}
              –{" "}
              <strong className="font-semibold text-slate-800 dark:text-slate-100">
                {formatDate(plansData.endDate)}
              </strong>
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border border-emerald-500/25">
              {plansData.assignmentStatus || "ACTIVE"}
            </span>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 rounded-full border-3 border-indigo-600 border-t-transparent animate-spin" />
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            Loading your plans...
          </span>
        </div>
      ) : isError ? (
        <Container
          variant="secondary"
          className="w-full! max-w-none! mx-0! p-8! text-center rounded-3xl! border-rose-200 dark:border-rose-900/50"
        >
          <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
            {error instanceof Error
              ? error.message
              : "Failed to load fitness plans."}
          </p>
          <Button
            onClick={() => refetch()}
            variant="secondary"
            size="sm"
            className="mt-4 rounded-xl!"
          >
            Try Again
          </Button>
        </Container>
      ) : activeTab === "workout" ? (
        workoutPlan ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start">
            {/* Left Column: Plan Metadata & Day Summary (matches WorkoutPlanDetails) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <Container
                variant="secondary"
                className="w-full! max-w-none! mx-0! flex flex-col p-6! rounded-3xl!"
              >
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80 dark:border-white/10">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/20 dark:bg-indigo-500/25 border border-indigo-400/35 text-indigo-700 dark:text-indigo-200 flex items-center justify-center shadow-xs shrink-0">
                    <LuDumbbell className="w-4 h-4" />
                  </div>
                  <h2 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                    Plan Information
                  </h2>
                </div>

                <div className="space-y-3.5 pt-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      Workout Plan Name
                    </span>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100 block mt-0.5">
                      {workoutPlan.planName || workoutPlan.name || "-"}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      Goal Target
                    </span>
                    <span className="text-xs font-bold bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35 px-2.5 py-0.5 rounded-lg inline-block mt-1 uppercase tracking-wider">
                      {workoutPlan.goal || workoutPlan.fitnessGoal || "General Fitness"}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      Description
                    </span>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-wrap leading-relaxed">
                      {workoutPlan.description || "No description provided."}
                    </p>
                  </div>
                </div>
              </Container>

              <WorkoutSummaryCard
                activeDay={activeDay}
                focus={currentDayWorkout?.focus}
                exercisesCount={activeDayExercises.length}
                totalSets={activeDayTotalSets}
              />
            </div>

            {/* Right Column: Day Selector & Exercise Cards */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <DaySelector
                activeDay={activeDay}
                onSelectDay={setActiveDay}
              />

              <div className="flex flex-col gap-4">
                <div className="ms-1 flex gap-2.5 items-center">
                  <LuCalendar className="w-4 h-4 text-indigo-500 dark:text-indigo-300" />
                  <div className="uppercase text-xs sm:text-sm font-semibold tracking-wider text-slate-800 dark:text-slate-100">
                    Scheduled Exercises ({activeDay})
                  </div>
                </div>

                <ExerciseCard
                  activeDay={activeDay}
                  exercise={currentDayWorkout}
                  readOnly
                />
              </div>
            </div>
          </div>
        ) : (
          <Container
            variant="secondary"
            className="w-full! max-w-none! mx-0! p-12! text-center rounded-3xl! border-dashed border-2 border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-3"
          >
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 border border-indigo-400/35 flex items-center justify-center">
              <LuDumbbell className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              No Workout Plan Assigned
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Your trainer has not assigned a specific workout routine yet.
              Speak with your coach to create a custom workout plan.
            </p>
          </Container>
        )
      ) : dietPlan ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start">
          {/* Left Column: Plan Metadata & Day Macro Totals (matches DietPlanDetails) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <Container
              variant="secondary"
              className="w-full! max-w-none! mx-0! flex flex-col p-6! rounded-3xl!"
            >
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80 dark:border-white/10">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/20 dark:bg-indigo-500/25 border border-indigo-400/35 text-indigo-700 dark:text-indigo-200 flex items-center justify-center shadow-xs shrink-0">
                  <LuSalad className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                  Plan Information
                </h2>
              </div>

              <div className="space-y-3.5 pt-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    Diet Plan Name
                  </span>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100 block mt-0.5">
                    {dietPlan.planName || dietPlan.name || "-"}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    Goal Target
                  </span>
                  <span className="text-xs font-bold bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35 px-2.5 py-0.5 rounded-lg inline-block mt-1 uppercase tracking-wider">
                    {dietPlan.goal || "Healthy Nutrition"}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    Description
                  </span>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-wrap leading-relaxed">
                    {dietPlan.description || "No description provided."}
                  </p>
                </div>
              </div>
            </Container>

            <DayTotals activeDay={activeDay} totals={activeTotals} />
          </div>

          {/* Right Column: Day Selector & Meal Cards */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <DaySelector activeDay={activeDay} onSelectDay={setActiveDay} />

            <div className="flex flex-col gap-4">
              <div className="ms-1 flex gap-2.5 items-center">
                <LuCalendar className="w-4 h-4 text-indigo-500 dark:text-indigo-300" />
                <div className="uppercase text-xs sm:text-sm font-semibold tracking-wider text-slate-800 dark:text-slate-100">
                  Scheduled Meals ({activeDay})
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                {meals.map((meal) => (
                  <MealCard
                    key={`member-dpl-meal-${meal}`}
                    meal={meal}
                    items={dietPlan?.[activeDay]?.[meal] || []}
                    readOnly
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <Container
          variant="secondary"
          className="w-full! max-w-none! mx-0! p-12! text-center rounded-3xl! border-dashed border-2 border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-3"
        >
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 border border-indigo-400/35 flex items-center justify-center">
            <LuSalad className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            No Diet Plan Assigned
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
            You currently do not have a diet or nutrition protocol linked to
            your account.
          </p>
        </Container>
      )}
    </div>
  );
};

export default MemberFitnessPlansView;
