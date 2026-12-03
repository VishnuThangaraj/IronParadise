import { useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import {
  LuCalendarCheck2,
  LuClock,
  LuCalendar,
  LuActivity,
} from "react-icons/lu";

import PageHeader from "@/shared/components/ui/page/PageHeader";
import Container from "@/shared/components/ui/containers/Container";
import DataTable from "@/shared/components/ui/table/DataTable";
import Button from "@/shared/components/ui/buttons/Button";
import Chip from "@/shared/components/ui/chip/Chip";
import { KPIGrid, KPICard } from "@/shared/components/ui/kpi";

import { useMemberSelfAttendance } from "../hooks/use-member-self-attendance";
import type { MemberAttendanceRecord } from "../types/member.types";

export const MemberAttendanceView = () => {
  const [monthFilter, setMonthFilter] = useState<string>("all");

  const queryParams = useMemo(() => {
    if (monthFilter === "all" || !monthFilter) return undefined;
    const [yearStr, monthStr] = monthFilter.split("-");
    const year = parseInt(yearStr || "", 10);
    const month = parseInt(monthStr || "", 10) - 1; // backend expects 0-indexed month (0-11)
    if (isNaN(year) || isNaN(month) || month < 0 || month > 11) {
      return undefined;
    }
    return {
      month,
      year,
      limit: 100,
    };
  }, [monthFilter]);

  const {
    data: response,
    isLoading,
    isError,
    error,
    refetch,
  } = useMemberSelfAttendance(queryParams);

  const records = useMemo(
    () => response?.data?.records ?? [],
    [response?.data?.records],
  );
  const totalVisits = response?.data?.totalVisits ?? records.length;
  const totalMinutes = response?.data?.totalMinutes ?? 0;
  const avgMinutes = response?.data?.averageMinutes ?? 0;

  const totalHours = useMemo(() => {
    return (totalMinutes / 60).toFixed(1);
  }, [totalMinutes]);

  const formatTime = (isoString?: string | null) => {
    if (!isoString) return "-";
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (isoString?: string | null) => {
    if (!isoString) return "-";
    const date = new Date(isoString);
    return date.toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatDuration = (mins?: number, checkOut?: string | null) => {
    if (!checkOut) return "Active Workout";
    if (!mins || mins <= 0) return "< 1 min";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${m}m`;
  };

  const columns: GridColDef<MemberAttendanceRecord>[] = useMemo(
    () => [
      {
        field: "date",
        headerName: "Date",
        flex: 1.3,
        minWidth: 165,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <div className="flex items-center gap-2 h-full text-xs font-semibold text-slate-800 dark:text-slate-200 leading-normal">
            <LuCalendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span>{formatDate(params.row.date || params.row.checkIn)}</span>
          </div>
        ),
      },
      {
        field: "checkIn",
        headerName: "Check In",
        flex: 0.95,
        minWidth: 115,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <div className="flex items-center gap-1.5 h-full text-xs font-mono font-medium text-slate-700 dark:text-slate-300 leading-normal">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            <span>{formatTime(params.row.checkIn)}</span>
          </div>
        ),
      },
      {
        field: "checkOut",
        headerName: "Check Out",
        flex: 0.95,
        minWidth: 120,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <div className="flex items-center h-full leading-normal">
            {params.row.checkOut ? (
              <div className="flex items-center gap-1.5 text-xs font-mono font-medium text-slate-700 dark:text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                <span>{formatTime(params.row.checkOut)}</span>
              </div>
            ) : (
              <span className="inline-flex items-center h-5 px-2 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border border-emerald-300/40">
                In Gym
              </span>
            )}
          </div>
        ),
      },
      {
        field: "durationMinutes",
        headerName: "Session Length",
        flex: 1.0,
        minWidth: 130,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <div className="flex items-center h-full leading-normal">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {formatDuration(params.row.durationMinutes, params.row.checkOut)}
            </span>
          </div>
        ),
      },
      {
        field: "status",
        headerName: "Status",
        flex: 1.0,
        minWidth: 135,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => {
          const row = params.row;
          const status = (row.status || "").toLowerCase();
          const isAct =
            status === "checked_in" ||
            status === "checked in" ||
            Boolean(row.checkIn && !row.checkOut);

          let variant: "active" | "inactive" | "warning" = "inactive";
          let label = "Checked Out";

          if (isAct) {
            variant = "active";
            label = "Checked In";
          } else if (status === "late") {
            variant = "warning";
            label = "Late";
          } else if (status === "half_day" || status === "half day") {
            variant = "warning";
            label = "Half Day";
          } else if (status === "present") {
            variant = "active";
            label = "Present";
          } else if (status === "checked_out" || status === "checked out") {
            variant = "inactive";
            label = "Checked Out";
          } else if (row.status) {
            label = row.status
              .replace(/_/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase());
          }

          return (
            <div className="flex items-center h-full leading-normal">
              <Chip
                variant={variant}
                dot
                label={label}
                size="sm"
                className="h-6! max-h-6!"
              />
            </div>
          );
        },
      },
      {
        field: "entryMethod",
        headerName: "Entry Method",
        flex: 0.9,
        minWidth: 120,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <div className="flex items-center h-full leading-normal">
            <span className="inline-flex items-center h-6 px-2.5 rounded-lg text-[11px] font-mono uppercase font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/60">
              {params.row.entryMethod || "Kiosk"}
            </span>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-6 w-full pb-10">
      {/* Header */}
      <PageHeader
        title="My Attendance History"
        description="Review all your gym visits, workout session durations, and training frequency."
      />

      {/* Overview Stat Cards (matches Dashboard KPI style) */}
      <KPIGrid columns={3}>
        <KPICard
          title="Total Check-Ins"
          value={totalVisits.toLocaleString()}
          icon={LuCalendarCheck2}
          color="emerald"
        />
        <KPICard
          title="Total Time in Gym"
          value={`${totalHours} hrs`}
          icon={LuClock}
          color="indigo"
        />
        <KPICard
          title="Avg Workout Time"
          value={`${avgMinutes} mins`}
          icon={LuActivity}
          color="cyan"
        />
      </KPIGrid>

      {/* Month & Year Filter Toolbar (matches Member Transactions Page) */}
      <Container
        variant="secondary"
        className="w-full! max-w-none! mx-0! p-3.5! sm:p-3! rounded-2xl! flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-xs relative! z-30! overflow-visible!"
      >
        <div className="flex items-center gap-2 px-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Filter by Month &amp; Year:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 justify-end">
          {/* Month & Year Picker */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-800/90 backdrop-blur-md hover:border-slate-300 dark:hover:border-slate-600 transition-all text-xs font-semibold text-slate-800 dark:text-slate-100 shadow-xs h-9">
            <LuCalendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="month"
              value={monthFilter === "all" ? "" : monthFilter}
              onChange={(e) => setMonthFilter(e.target.value || "all")}
              className="bg-transparent text-slate-700 dark:text-slate-200 text-xs font-medium outline-hidden cursor-pointer"
              aria-label="Filter by attendance month and year"
            />
            {monthFilter !== "all" && (
              <button
                type="button"
                onClick={() => setMonthFilter("all")}
                className="text-[10px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 ml-1 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </Container>

      {/* Data Table */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 rounded-full border-3 border-indigo-600 border-t-transparent animate-spin" />
          <span className="text-sm font-semibold text-slate-500">
            Loading your attendance logs...
          </span>
        </div>
      ) : isError ? (
        <Container
          variant="secondary"
          className="w-full! max-w-none! mx-0! p-8 text-center rounded-2xl border-rose-200"
        >
          <p className="text-sm font-semibold text-rose-600">
            {error instanceof Error
              ? error.message
              : "Failed to load attendance logs."}
          </p>
          <Button
            onClick={() => refetch()}
            variant="secondary"
            size="sm"
            className="mt-4"
          >
            Try Again
          </Button>
        </Container>
      ) : (
        <div className="relative z-0 w-full">
          <Container
            variant="secondary"
            className="w-full! max-w-none! mx-0! p-0! overflow-hidden rounded-2xl! flex-col shadow-xs"
          >
            <DataTable
              rows={records}
              columns={columns}
              getRowId={(row) => row._id || row.attendanceId}
              pageSize={10}
              height={550}
              className="border-none! rounded-none! shadow-none! bg-transparent!"
            />
          </Container>
        </div>
      )}
    </div>
  );
};

export default MemberAttendanceView;
