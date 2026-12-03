import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  LuUsers,
  LuCalendarCheck2,
  LuDumbbell,
  LuFlame,
  LuClock,
  LuArrowRight,
  LuArrowUpRight,
  LuCalendar,
  LuUtensils,
  LuShieldCheck,
  LuTrendingUp,
  LuQrCode,
  LuCircleCheck,
  LuBriefcase,
} from "react-icons/lu";
import Container from "@/shared/components/ui/containers/Container";
import PageHeader from "@/shared/components/ui/page/PageHeader";
import KPICard from "@/shared/components/ui/kpi/KPICard";
import MemberAvatar from "@/modules/member/components/MemberAvatar";
import type { TrainerDashboardData } from "../../types/dashboard.types";

interface TrainerDashboardProps {
  overview: TrainerDashboardData;
}

const getInitials = (name?: string) => {
  if (!name) return "TR";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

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

export const TrainerDashboard = ({ overview }: TrainerDashboardProps) => {
  const navigate = useNavigate();
  const {
    trainerProfile,
    kpis,
    todayAttendanceFeed,
    assignedMembers,
    personalStats,
    upcomingEvents,
  } = overview;

  const formatTime = (isoString?: string | null) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const firstName = trainerProfile?.fullName?.trim()?.split(" ")[0] || "Coach";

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

  const coverageStats = useMemo(() => {
    const total = assignedMembers.length;
    const withWorkout = assignedMembers.filter((m) => Boolean(m.workoutPlan)).length;
    const withDiet = assignedMembers.filter((m) => Boolean(m.dietPlan)).length;
    const workoutPct = total > 0 ? Math.round((withWorkout / total) * 100) : 0;
    const dietPct = total > 0 ? Math.round((withDiet / total) * 100) : 0;
    return { total, withWorkout, withDiet, workoutPct, dietPct };
  }, [assignedMembers]);

  const quickActions = [
    {
      label: "Assigned Members",
      desc: "Manage client roster",
      icon: LuUsers,
      path: "/trainer/my-members",
      iconColor:
        "bg-indigo-50 text-indigo-600 border-indigo-200/80 dark:bg-indigo-500/20 dark:text-indigo-200 dark:border-indigo-400/35 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 dark:group-hover:bg-indigo-500 dark:group-hover:border-indigo-500",
    },
    {
      label: "Member Attendance",
      desc: "Track trainee check-ins",
      icon: LuCalendarCheck2,
      path: "/trainer/members-attendance",
      iconColor:
        "bg-emerald-50 text-emerald-600 border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 dark:group-hover:bg-emerald-500 dark:group-hover:border-emerald-500",
    },
    {
      label: "Workout Plans",
      desc: "Build training routines",
      icon: LuDumbbell,
      path: "/plan/workout/list",
      iconColor:
        "bg-amber-50 text-amber-600 border-amber-200/60 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600 dark:group-hover:bg-amber-500 dark:group-hover:border-amber-500",
    },
    {
      label: "Diet Plans",
      desc: "Structure nutrition tracks",
      icon: LuUtensils,
      path: "/plan/diet/list",
      iconColor:
        "bg-rose-50 text-rose-600 border-rose-200/60 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20 group-hover:bg-rose-600 group-hover:text-white group-hover:border-rose-600 dark:group-hover:bg-rose-500 dark:group-hover:border-rose-500",
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full transition-colors duration-300">
      {/* Top Executive Page Header (matches Admin Dashboard) */}
      <PageHeader
        title={`${getGreeting()}, ${firstName}`}
        description="Monitor your assigned trainees, live floor activity, coaching plans, and daily gym schedule."
      />

      {/* Coach Profile & Shift Summary Card */}
      <Container
        variant="secondary"
        className="w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative shrink-0">
            {trainerProfile.profileImage ? (
              <img
                src={trainerProfile.profileImage}
                alt={trainerProfile.fullName}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shadow-xs"
              />
            ) : (
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-linear-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-lg font-bold shadow-xs">
                {getInitials(trainerProfile.fullName)}
              </div>
            )}
            <span
              title={personalStats.todayCheckedIn ? "Checked In" : "Off Floor"}
              className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                personalStats.todayCheckedIn ? "bg-emerald-500" : "bg-slate-400"
              }`}
            />
          </div>

          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                {trainerProfile.fullName}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35">
                {trainerProfile.userId}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <LuBriefcase className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              <span className="truncate">
                {trainerProfile.qualification} • {trainerProfile.experienceYears} Years Experience
              </span>
            </p>

            {trainerProfile.specialization?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-0.5">
                {trainerProfile.specialization.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/60"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Shift & Attendance Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full lg:w-auto shrink-0">
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/25 text-indigo-600 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-400/35 flex items-center justify-center shrink-0">
              <LuClock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                Shift Window
              </p>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                {trainerProfile.shiftTime?.start || "--:--"} – {trainerProfile.shiftTime?.end || "--:--"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/25 flex items-center justify-center shrink-0">
              <LuShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                Today&apos;s Punch
              </p>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                {personalStats.todayCheckedIn
                  ? `In (${formatTime(personalStats.todayCheckInTime)})`
                  : "Not Punched"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80">
            <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-200/80 dark:border-violet-500/25 flex items-center justify-center shrink-0">
              <LuCircleCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                Month Days
              </p>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                {personalStats.personalAttendanceThisMonth} Completed
              </p>
            </div>
          </div>
        </div>
      </Container>

      {/* Section 1: KPI Metrics Grid (3x2 layout matching Admin Dashboard) */}
      <section aria-label="Trainer Key Metrics" className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 w-full">
          <KPICard
            title="Assigned Members"
            value={kpis.totalAssignedMembers.toLocaleString()}
            icon={LuUsers}
            color="indigo"
            onClick={() => navigate("/trainer/my-members")}
            className="cursor-pointer"
          />
          <KPICard
            title="Present Today"
            value={kpis.todayAssignedPresent.toLocaleString()}
            icon={LuCalendarCheck2}
            color="emerald"
            onClick={() => navigate("/trainer/members-attendance")}
            className="cursor-pointer"
          />
          <KPICard
            title="Training Now"
            value={kpis.currentlyCheckedIn.toLocaleString()}
            icon={LuDumbbell}
            color="cyan"
            onClick={() => navigate("/trainer/members-attendance")}
            className="cursor-pointer"
          />
          <KPICard
            title="Workout Plans"
            value={kpis.activeWorkoutPlans.toLocaleString()}
            icon={LuFlame}
            color="amber"
            onClick={() => navigate("/plan/workout/list")}
            className="cursor-pointer"
          />
          <KPICard
            title="Diet Plans"
            value={kpis.activeDietPlans.toLocaleString()}
            icon={LuUtensils}
            color="rose"
            onClick={() => navigate("/plan/diet/list")}
            className="cursor-pointer"
          />
          <KPICard
            title="Turnout Rate"
            value={`${kpis.attendanceRate}%`}
            icon={LuTrendingUp}
            color="violet"
          />
        </div>
      </section>

      {/* Section 2: Operational Feeds (Today's Trainee Check-Ins & Assigned Roster) */}
      <section aria-label="Trainee Activity and Roster" className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
          {/* Live Assigned Members Check-In Feed */}
          <Container
            variant="secondary"
            className="w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Live Trainee Check-Ins
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Real-time gym visits by your assigned members today
                </p>
              </div>

              <button
                onClick={() => navigate("/trainer/members-attendance")}
                className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-indigo-600 dark:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors cursor-pointer group whitespace-nowrap"
              >
                <span>Full Log</span>
                <LuArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800/60 flex-1 overflow-y-auto no-scrollbar max-h-84">
              {todayAttendanceFeed.length === 0 ? (
                <div className="py-10 flex flex-col items-center justify-center text-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-200 flex items-center justify-center">
                    <LuCalendarCheck2 className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    No assigned members have checked in today yet
                  </p>
                </div>
              ) : (
                todayAttendanceFeed.slice(0, 6).map((rec) => {
                  const isCheckedOut = Boolean(rec.checkOut) || rec.status === "checked_out";
                  return (
                    <div
                      key={rec.attendanceId}
                      className="py-2.5 -mx-2 px-2 flex items-center justify-between gap-3 group hover:bg-slate-50/60 dark:hover:bg-slate-800/30 rounded-xl transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {rec.profileImage ? (
                          <img
                            src={rec.profileImage}
                            alt={rec.fullName}
                            className="w-8.5 h-8.5 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700 shadow-xs"
                          />
                        ) : (
                          <div className="w-8.5 h-8.5 rounded-full bg-linear-to-br from-indigo-500 to-purple-600 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs">
                            {getInitials(rec.fullName)}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {rec.fullName}
                          </p>
                          <div className="flex items-center gap-2 text-[10.5px] text-slate-400 dark:text-slate-500 mt-0.5">
                            <span className="flex items-center gap-1">
                              <LuClock className="w-3 h-3 text-slate-400" />
                              {formatTime(rec.checkIn)}
                              {rec.checkOut ? ` – ${formatTime(rec.checkOut)}` : ""}
                            </span>
                            {rec.entryMethod && (
                              <>
                                <span>•</span>
                                <span className="flex items-center gap-0.5 uppercase text-[9.5px] font-semibold">
                                  <LuQrCode className="w-3 h-3" />
                                  {rec.entryMethod}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        {!isCheckedOut ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            On Floor
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700/60">
                            Checked Out
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Container>

          {/* Assigned Trainees Roster Snapshot */}
          <Container
            variant="secondary"
            className="w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Assigned Members Overview
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  {assignedMembers.length} active client profiles in your roster
                </p>
              </div>

              <button
                onClick={() => navigate("/trainer/my-members")}
                className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-indigo-600 dark:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors cursor-pointer group whitespace-nowrap"
              >
                <span>View Roster</span>
                <LuArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800/60 flex-1 overflow-y-auto no-scrollbar max-h-84">
              {assignedMembers.length === 0 ? (
                <div className="py-10 flex flex-col items-center justify-center text-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-200 flex items-center justify-center">
                    <LuUsers className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    No members are currently assigned to you
                  </p>
                </div>
              ) : (
                assignedMembers.slice(0, 6).map((member) => (
                  <div
                    key={member.userId}
                    onClick={() => navigate("/trainer/my-members")}
                    className="py-2.5 -mx-2 px-2 flex items-center justify-between gap-3 group hover:bg-slate-50/60 dark:hover:bg-slate-800/30 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <MemberAvatar
                        profileImage={member.profileImage}
                        name={member.fullName}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {member.fullName}
                        </p>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                          {member.membershipPlan?.planName ||
                            member.membershipPlan?.name ||
                            "Standard Membership"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {member.workoutPlan && (
                        <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35">
                          {member.workoutPlan.name || member.workoutPlan.planName}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          member.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border-emerald-500/20"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200/60 dark:border-slate-700/60"
                        }`}
                      >
                        {member.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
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
                Direct shortcuts to frequent coaching and member management workflows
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

      {/* Section 4: Upcoming Gym Events & Coaching Coverage */}
      <section aria-label="Schedule and Coaching Coverage" className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
          {/* Upcoming Gym Events (matches Admin UpcomingEventsWidget) */}
          <Container
            variant="secondary"
            className="w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col justify-between lg:col-span-2"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Upcoming Gym Events
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Schedules, fitness workshops & community challenges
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
              {upcomingEvents.length === 0 ? (
                <div className="py-10 flex flex-col items-center justify-center text-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-200 flex items-center justify-center">
                    <LuCalendar className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    No upcoming events scheduled at this moment
                  </p>
                </div>
              ) : (
                upcomingEvents.slice(0, 4).map((ev) => {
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

          {/* Coaching Coverage Breakdown */}
          <Container
            variant="secondary"
            className="w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col justify-between lg:col-span-1"
          >
            <div className="pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Coaching Coverage
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                Plan assignment & attendance completion
              </p>
            </div>

            <div className="flex flex-col gap-4 my-4 flex-1 justify-center">
              {/* Workout Plan Coverage */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Workout Plan Coverage
                  </span>
                  <span className="font-bold font-mono text-indigo-700 dark:text-indigo-200">
                    {coverageStats.withWorkout}/{coverageStats.total} ({coverageStats.workoutPct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                    style={{ width: `${coverageStats.workoutPct}%` }}
                  />
                </div>
              </div>

              {/* Diet Plan Coverage */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Diet Plan Coverage
                  </span>
                  <span className="font-bold font-mono text-emerald-600 dark:text-emerald-300">
                    {coverageStats.withDiet}/{coverageStats.total} ({coverageStats.dietPct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${coverageStats.dietPct}%` }}
                  />
                </div>
              </div>

              {/* Today's Turnout Rate */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Today&apos;s Trainee Turnout
                  </span>
                  <span className="font-bold font-mono text-violet-600 dark:text-violet-300">
                    {kpis.todayAssignedPresent}/{kpis.activeAssignedMembers} ({kpis.attendanceRate}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all duration-500"
                    style={{ width: `${Math.min(100, kpis.attendanceRate)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Status</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border border-emerald-500/20 capitalize">
                {trainerProfile.employmentStatus || "Active"}
              </span>
            </div>
          </Container>
        </div>
      </section>
    </div>
  );
};

export default TrainerDashboard;
