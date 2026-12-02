import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LuCalendar,
  LuCake,
  LuArrowRight,
  LuClock,
} from "react-icons/lu";
import Container from "@/shared/components/ui/containers/Container";
import type { DashboardEvent, DashboardBirthday } from "../../types/dashboard.types";

interface UpcomingEventsWidgetProps {
  events: DashboardEvent[];
  birthdays: DashboardBirthday[];
  className?: string;
}

export const UpcomingEventsWidget = ({
  events = [],
  birthdays = [],
  className = "",
}: UpcomingEventsWidgetProps) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"events" | "birthdays">("events");

  const now = new Date();
  const currentDay = now.getDate();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const currentMonthName = now.toLocaleDateString("en-US", { month: "short" });
  const currentFullMonthName = now.toLocaleDateString("en-US", { month: "long" });

  const isEventToday = (dateStr: string) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    return (
      d.getDate() === currentDay &&
      d.getMonth() === currentMonth &&
      d.getFullYear() === currentYear
    );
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

  const formatDateBadge = (dateStr: string) => {
    if (!dateStr) return { month: "", day: "" };
    const date = new Date(dateStr);
    const month = date.toLocaleDateString("en-US", { month: "short" });
    const day = date.getDate();
    return { month, day };
  };

  return (
    <Container
      variant="secondary"
      className={`w-full! max-w-none! mx-0! p-4! sm:p-5! rounded-2xl! flex-col ${className}`}
    >
      {/* Header with Switcher Tabs */}
      <div className="w-full min-w-0 flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/70 rounded-xl border border-slate-200/70 dark:border-slate-700/50 min-w-0">
          <button
            onClick={() => setActiveTab("events")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "events"
                ? "bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 shadow-xs ring-1 ring-indigo-300/80 dark:ring-indigo-400/35"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <LuCalendar className="w-3.5 h-3.5 shrink-0" />
            <span>Events</span>
            <span
              className={`px-1.5 py-px rounded-full text-[10px] font-bold ${
                activeTab === "events"
                  ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200"
                  : "bg-slate-200/70 text-slate-600 dark:bg-slate-700/70 dark:text-slate-300"
              }`}
            >
              {events.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("birthdays")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "birthdays"
                ? "bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs ring-1 ring-slate-200/80 dark:ring-slate-700/80"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <LuCake className="w-3.5 h-3.5 shrink-0" />
            <span>Birthdays</span>
            <span
              className={`px-1.5 py-px rounded-full text-[10px] font-bold ${
                activeTab === "birthdays"
                  ? "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300"
                  : "bg-slate-200/70 text-slate-600 dark:bg-slate-700/70 dark:text-slate-300"
              }`}
            >
              {birthdays.length}
            </span>
          </button>
        </div>

        <button
          onClick={() => navigate("/events")}
          className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-indigo-600 dark:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors cursor-pointer group whitespace-nowrap"
        >
          <span>Calendar</span>
          <LuArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Content Area */}
      <div className="mt-2 flex-1">
        {activeTab === "events" ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {events.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center gap-2">
                <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-200 flex items-center justify-center">
                  <LuCalendar className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  No upcoming events for {currentFullMonthName}
                </p>
              </div>
            ) : (
              events.slice(0, 5).map((ev) => {
                const { month, day } = formatDateBadge(ev.date);
                const todayEvent = isEventToday(ev.date);
                return (
                  <div
                    key={ev.eventId}
                    onClick={() => navigate("/events")}
                    className="py-2.5 -mx-2 px-2 flex items-center justify-between gap-3 group hover:bg-indigo-50/70 dark:hover:bg-indigo-500/15 rounded-xl transition-colors cursor-pointer"
                  >
                    {/* Date Badge & Title */}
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
                        ev.visibility
                      )}`}
                    >
                      {ev.visibility === "all" ? "Open for All" : ev.visibility}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {birthdays.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center gap-2">
                <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-500 dark:text-rose-400 flex items-center justify-center">
                  <LuCake className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  No member or trainer birthdays in {currentFullMonthName}
                </p>
              </div>
            ) : (
              birthdays.slice(0, 5).map((b) => {
                const isBirthdayToday = b.day === currentDay;
                return (
                  <div
                    key={b.userId}
                    className="py-2.5 -mx-2 px-2 flex items-center justify-between gap-3 rounded-xl hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {b.profileImage ? (
                        <img
                          src={b.profileImage}
                          alt={b.fullName}
                          className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700 shadow-xs"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-rose-500 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs">
                          {b.fullName.slice(0, 2).toUpperCase()}
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                            {b.fullName}
                          </p>
                          <span className="shrink-0 text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                            {b.role}
                          </span>
                        </div>
                        <p className="text-[11px] text-rose-600/90 dark:text-rose-400/90 font-medium mt-0.5 flex items-center gap-1">
                          <LuCake className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            {isBirthdayToday
                              ? "Celebrating today!"
                              : `Celebrating in ${currentFullMonthName}`}
                          </span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 text-[11px] font-bold font-mono px-2.5 py-0.5 rounded-full border ${
                        isBirthdayToday
                          ? "bg-rose-600 text-white border-rose-600"
                          : "text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 border-rose-200/70 dark:border-rose-500/20"
                      }`}
                    >
                      {isBirthdayToday ? "Today" : `${currentMonthName} ${b.day}`}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </Container>
  );
};

export default UpcomingEventsWidget;
