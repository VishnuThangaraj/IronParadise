import { useNavigate } from "react-router-dom";
import {
  LuFlame,
  LuCalendarCheck2,
  LuClock,
  LuDumbbell,
  LuSalad,
  LuUsers,
  LuCalendar,
  LuArrowRight,
  LuArrowUpRight,
  LuCreditCard,
  LuShieldCheck,
  LuCheck,
  LuBriefcase,
} from "react-icons/lu";

import Container from "@/shared/components/ui/containers/Container";
import PageHeader from "@/shared/components/ui/page/PageHeader";
import KPICard from "@/shared/components/ui/kpi/KPICard";
import MemberAvatar from "@/modules/member/components/MemberAvatar";
import TrainerAvatar from "@/modules/trainer/components/TrainerAvatar";
import type { MemberDashboardData } from "../../types/dashboard.types";

interface MemberDashboardProps {
  overview: MemberDashboardData;
}

const getVisibilityBadgeClass = (visibility: string) => {
  switch (visibility) {
    case "all":
      return "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20";
    case "member":
      return "bg-sky-50 text-sky-700 border-sky-200/70 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/20";
    case "trainer":
      return "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/60";
  }
};

export const MemberDashboard = ({ overview }: MemberDashboardProps) => {
  const navigate = useNavigate();
  const {
    memberProfile,
    kpis,
    activeMembership,
    assignedTrainer,
    assignedWorkoutPlan,
    assignedDietPlan,
    recentAttendance,
    paymentSummary,
    upcomingEvents = [],
  } = overview;

  const formatTime = (isoString?: string | null) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (isoString?: string | null) => {
    if (!isoString) return "N/A";
    const date = new Date(isoString);
    return date.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const firstName = memberProfile?.fullName?.trim()?.split(" ")[0] || "Athlete";

  const now = new Date();
  const currentDay = now.getDate();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const isEventToday = (dateStr: string) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    return (
      d.getDate() === currentDay &&
      d.getMonth() === currentMonth &&
      d.getFullYear() === currentYear
    );
  };

  const formatDateBadge = (dateStr: string) => {
    if (!dateStr) return { month: "", day: "" };
    const date = new Date(dateStr);
    return {
      month: date.toLocaleDateString("en-US", { month: "short" }),
      day: date.getDate(),
    };
  };

  const memberVisibleEvents = upcomingEvents.filter(
    (ev) => ev.visibility === "all" || ev.visibility === "member",
  );

  const quickActions = [
    {
      label: "My Attendance",
      desc: "View monthly check-in logs",
      icon: LuCalendarCheck2,
      path: "/member/my-attendance",
      iconColor:
        "bg-indigo-50 text-indigo-600 border-indigo-200/80 dark:bg-indigo-500/20 dark:text-indigo-200 dark:border-indigo-400/35 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 dark:group-hover:bg-indigo-500 dark:group-hover:border-indigo-500",
    },
    {
      label: "My Trainer",
      desc: "Coach profile & shift hours",
      icon: LuUsers,
      path: "/member/my-trainer",
      iconColor:
        "bg-emerald-50 text-emerald-600 border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 dark:group-hover:bg-emerald-500 dark:group-hover:border-emerald-500",
    },
    {
      label: "My Fitness Plans",
      desc: "Workout routines & diet",
      icon: LuDumbbell,
      path: "/member/my-plans",
      iconColor:
        "bg-amber-50 text-amber-600 border-amber-200/60 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600 dark:group-hover:bg-amber-500 dark:group-hover:border-amber-500",
    },
    {
      label: "My Membership",
      desc: "Plan status & receipts",
      icon: LuCreditCard,
      path: "/member/my-membership",
      iconColor:
        "bg-cyan-50 text-cyan-600 border-cyan-200/60 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20 group-hover:bg-cyan-600 group-hover:text-white group-hover:border-cyan-600 dark:group-hover:bg-cyan-500 dark:group-hover:border-cyan-500",
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full transition-colors duration-300">
      {/* Top Executive Page Header */}
      <PageHeader
        title={`${getGreeting()}, ${firstName}`}
        description="Track your workouts, nutrition strategy, gym attendance, and active membership status."
      />

      {/* Member Profile & Membership Summary Bar */}
      <Container
        variant="secondary"
        className="w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative shrink-0">
            <MemberAvatar
              profileImage={memberProfile.profileImage}
              name={memberProfile.fullName}
              size="md"
            />
            <span
              title={
                kpis.todayGymStatus === "CHECKED_IN"
                  ? "Currently Checked In"
                  : "Gym Status"
              }
              className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                kpis.todayGymStatus === "CHECKED_IN"
                  ? "bg-emerald-500"
                  : kpis.todayGymStatus === "COMPLETED"
                    ? "bg-indigo-500"
                    : "bg-slate-400"
              }`}
            />
          </div>

          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                {memberProfile.fullName}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35">
                {memberProfile.userId}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <LuShieldCheck className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              <span className="truncate">
                {activeMembership ? (
                  <>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {activeMembership.planName || activeMembership.name}
                    </span>{" "}
                    • Valid until {formatDate(activeMembership.endDate)}
                  </>
                ) : (
                  "No active membership plan"
                )}
              </span>
            </p>
          </div>
        </div>

        {/* Status & Streak Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full lg:w-auto shrink-0">
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/25 text-indigo-600 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-400/35 flex items-center justify-center shrink-0">
              {kpis.todayGymStatus === "COMPLETED" ? (
                <LuCheck className="w-4 h-4" />
              ) : (
                <LuClock className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                Today&apos;s Gym
              </p>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                {kpis.todayGymStatus === "CHECKED_IN"
                  ? `In (${formatTime(kpis.todayCheckInTime)})`
                  : kpis.todayGymStatus === "COMPLETED"
                    ? "Completed"
                    : "Not Visited"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80">
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/25 flex items-center justify-center shrink-0">
              <LuFlame className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                Streak
              </p>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                {kpis.attendanceStreak} Days
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/25 flex items-center justify-center shrink-0">
              <LuCreditCard className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                Billing
              </p>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                {paymentSummary
                  ? paymentSummary.amountDue > 0
                    ? `Due ₹${paymentSummary.amountDue}`
                    : "Fully Paid"
                  : "Up to Date"}
              </p>
            </div>
          </div>
        </div>
      </Container>

      {/* Section 1: KPI Cards Grid (clean Admin-style KPI cards without bottom divider) */}
      <section aria-label="Member Key Metrics" className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 w-full">
          <KPICard
            title="Monthly Visits"
            value={kpis.totalVisitsThisMonth.toLocaleString()}
            icon={LuCalendarCheck2}
            color="emerald"
            onClick={() => navigate("/member/my-attendance")}
            className="cursor-pointer"
          />
          <KPICard
            title="Workout Streak"
            value={`${kpis.attendanceStreak} Days`}
            icon={LuFlame}
            color="amber"
            onClick={() => navigate("/member/my-attendance")}
            className="cursor-pointer"
          />
          <KPICard
            title="Avg Session"
            value={`${kpis.averageSessionMinutes} mins`}
            icon={LuClock}
            color="indigo"
            onClick={() => navigate("/member/my-plans")}
            className="cursor-pointer"
          />
          <KPICard
            title="Plan Validity"
            value={`${kpis.daysRemainingInPlan} Days`}
            icon={LuShieldCheck}
            color="cyan"
            onClick={() => navigate("/member/my-membership")}
            className="cursor-pointer"
          />
        </div>
      </section>

      {/* Section 2: Assigned Coach & Active Programs */}
      <section aria-label="Coach and Fitness Programs" className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Assigned Personal Trainer (5 cols) */}
          <Container
            variant="secondary"
            className="lg:col-span-5 w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Assigned Personal Trainer
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Your dedicated coaching mentor
                </p>
              </div>
              {assignedTrainer && (
                <button
                  onClick={() => navigate("/member/my-trainer")}
                  className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-indigo-600 dark:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors cursor-pointer group whitespace-nowrap"
                >
                  <span>Profile</span>
                  <LuArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              )}
            </div>

            {assignedTrainer ? (
              <div className="flex flex-col gap-4 flex-1 justify-between">
                <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80">
                  <TrainerAvatar
                    profileImage={assignedTrainer.profileImage}
                    name={assignedTrainer.fullName}
                    size="md"
                  />
                  <div className="flex flex-col min-w-0">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-slate-50 truncate">
                      {assignedTrainer.fullName}
                    </h4>
                    <span className="text-xs text-indigo-600 dark:text-indigo-300 font-medium truncate">
                      {assignedTrainer.qualification}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1">
                      <LuBriefcase className="w-3 h-3 shrink-0" />
                      {assignedTrainer.experienceYears} Years Experience
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 dark:text-slate-500 font-medium">
                      Available Shift
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 font-mono text-[11px]">
                      {assignedTrainer.shiftTime?.start} – {assignedTrainer.shiftTime?.end}
                    </span>
                  </div>

                  {assignedTrainer.specialization?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {assignedTrainer.specialization.map((spec, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/60"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => navigate("/member/my-trainer")}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 hover:bg-indigo-100/80 dark:hover:bg-indigo-500/30 border border-indigo-200/80 dark:border-indigo-400/35 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>View Coach Profile</span>
                  <LuArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="py-10 flex flex-col items-center justify-center text-center gap-2 flex-1">
                <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-200 flex items-center justify-center">
                  <LuUsers className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  No Trainer Assigned Yet
                </p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 max-w-xs">
                  Contact the gym front desk to get a personal coach assigned.
                </p>
              </div>
            )}
          </Container>

          {/* Right Column: Active Workout & Diet Strategy (7 cols) */}
          <Container
            variant="secondary"
            className="lg:col-span-7 w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Active Fitness Programs
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Your current workout routine and nutrition track
                </p>
              </div>
              <button
                onClick={() => navigate("/member/my-plans")}
                className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-indigo-600 dark:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors cursor-pointer group whitespace-nowrap"
              >
                <span>All Plans</span>
                <LuArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              {/* Workout Routine Card */}
              <div className="p-4 sm:p-5 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-200 flex items-center gap-1.5">
                    <span className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-500/25 border border-indigo-200/80 dark:border-indigo-400/35 flex items-center justify-center">
                      <LuDumbbell className="w-3.5 h-3.5" />
                    </span>
                    Workout Plan
                  </span>
                  {assignedWorkoutPlan?.difficulty && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35">
                      {assignedWorkoutPlan.difficulty}
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-slate-50">
                    {assignedWorkoutPlan?.planName ||
                      assignedWorkoutPlan?.name ||
                      "General Gym Routine"}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Goal: {assignedWorkoutPlan?.fitnessGoal || "Overall strength & conditioning"}
                  </p>
                </div>

                <button
                  onClick={() => navigate("/member/my-plans")}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-200 hover:underline inline-flex items-center gap-1 pt-1 cursor-pointer w-fit"
                >
                  View Exercises <LuArrowRight className="w-3 h-3" />
                </button>
              </div>

              {/* Diet Plan Card */}
              <div className="p-4 sm:p-5 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300 flex items-center gap-1.5">
                    <span className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/25 flex items-center justify-center">
                      <LuSalad className="w-3.5 h-3.5" />
                    </span>
                    Diet Strategy
                  </span>
                  {assignedDietPlan?.caloriesPerDay && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border border-emerald-500/20">
                      {assignedDietPlan.caloriesPerDay} kcal
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-slate-50">
                    {assignedDietPlan?.planName ||
                      assignedDietPlan?.name ||
                      "Healthy Nutrition Strategy"}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Focus: {assignedDietPlan?.goal || "Clean eating & macronutrient balance"}
                  </p>
                </div>

                <button
                  onClick={() => navigate("/member/my-plans")}
                  className="text-xs font-semibold text-emerald-600 dark:text-emerald-300 hover:underline inline-flex items-center gap-1 pt-1 cursor-pointer w-fit"
                >
                  View Meals <LuArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </Container>
        </div>
      </section>

      {/* Section 3: Quick Operations Bar (matches Admin QuickActionsWidget) */}
      <section aria-label="Quick Operations" className="w-full">
        <Container
          variant="secondary"
          className="w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col justify-between"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Quick Operations
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                Direct shortcuts to your attendance, trainer, plans, and membership
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 mt-3.5">
            {quickActions.map((act) => {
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
      </section>

      {/* Section 4: Recent Gym Attendance & Upcoming Gym Events */}
      <section aria-label="Attendance and Upcoming Events" className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Recent Attendance Log (7 cols) */}
          <Container
            variant="secondary"
            className="lg:col-span-7 w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Recent Gym Attendance
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Your latest check-in sessions and duration
                </p>
              </div>

              <button
                onClick={() => navigate("/member/my-attendance")}
                className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-indigo-600 dark:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors cursor-pointer group whitespace-nowrap"
              >
                <span>Full History</span>
                <LuArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="mt-2 flex-1 divide-y divide-slate-100 dark:divide-slate-800/60">
              {recentAttendance && recentAttendance.length > 0 ? (
                recentAttendance.slice(0, 5).map((log) => {
                  const isActive = log.status === "Checked In" || !log.checkOut;
                  return (
                    <div
                      key={log.attendanceId}
                      className="py-2.5 -mx-2 px-2 flex items-center justify-between gap-3 text-xs rounded-xl hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8.5 h-8.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-400/35 flex items-center justify-center shrink-0">
                          <LuCalendar className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
                            {formatDate(log.date || log.checkIn)}
                          </p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                            In: {formatTime(log.checkIn)}
                            {log.checkOut ? ` • Out: ${formatTime(log.checkOut)}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-semibold text-[11px] text-slate-500 dark:text-slate-400">
                          {log.durationMinutes > 0 ? `${log.durationMinutes}m` : "Live"}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border-emerald-500/20"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200/60 dark:border-slate-700/60"
                          }`}
                        >
                          {isActive && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          )}
                          {log.status}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-10 flex flex-col items-center justify-center text-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-200 flex items-center justify-center">
                    <LuCalendarCheck2 className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    No recent attendance recorded. Visit the gym kiosk to check in!
                  </p>
                </div>
              )}
            </div>
          </Container>

          {/* Upcoming Gym Events (5 cols, matches Admin UpcomingEventsWidget) */}
          <Container
            variant="secondary"
            className="lg:col-span-5 w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Upcoming Gym Events
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Public & member workshops and challenges
                </p>
              </div>

              <button
                onClick={() => navigate("/events")}
                className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-indigo-600 dark:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors cursor-pointer group whitespace-nowrap"
              >
                <span>Calendar</span>
                <LuArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="mt-2 flex-1 divide-y divide-slate-100 dark:divide-slate-800/60">
              {memberVisibleEvents.length === 0 ? (
                <div className="py-10 flex flex-col items-center justify-center text-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-200 flex items-center justify-center">
                    <LuCalendar className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    No upcoming events scheduled right now
                  </p>
                </div>
              ) : (
                memberVisibleEvents.slice(0, 4).map((ev) => {
                  const { month, day } = formatDateBadge(ev.date);
                  const todayEvent = isEventToday(ev.date);
                  return (
                    <div
                      key={ev.eventId}
                      onClick={() => navigate("/events")}
                      className="py-2.5 -mx-2 px-2 flex items-center justify-between gap-3 group hover:bg-indigo-50/70 dark:hover:bg-indigo-500/15 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl border flex flex-col items-center justify-center shrink-0 shadow-xs ${
                            todayEvent
                              ? "bg-indigo-600 border-indigo-600 text-white"
                              : "bg-indigo-50 dark:bg-indigo-500/20 border-indigo-200/80 dark:border-indigo-400/35"
                          }`}
                        >
                          <span
                            className={`text-[9px] uppercase font-bold tracking-wider leading-none ${
                              todayEvent
                                ? "text-indigo-100"
                                : "text-indigo-600 dark:text-indigo-200"
                            }`}
                          >
                            {month}
                          </span>
                          <span
                            className={`text-sm font-black font-mono leading-none mt-0.5 ${
                              todayEvent
                                ? "text-white"
                                : "text-slate-900 dark:text-slate-100"
                            }`}
                          >
                            {day}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate group-hover:text-indigo-700 dark:group-hover:text-indigo-100 transition-colors">
                            {ev.title}
                          </p>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            <LuClock className="w-3 h-3 text-indigo-500 dark:text-indigo-300 shrink-0" />
                            <span className="truncate">{ev.time}</span>
                            {todayEvent && (
                              <span className="px-1.5 py-px rounded-sm text-[9px] font-bold uppercase bg-indigo-100 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200">
                                Today
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 capitalize text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${getVisibilityBadgeClass(
                          ev.visibility,
                        )}`}
                      >
                        {ev.visibility === "all" ? "Open for All" : ev.visibility}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </Container>
        </div>
      </section>
    </div>
  );
};

export default MemberDashboard;
