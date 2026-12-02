import { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { GridColDef } from "@mui/x-data-grid";
import {
  LuUsers,
  LuCalendarCheck2,
  LuDumbbell,
  LuSalad,
  LuPhone,
  LuMail,
  LuClock,
  LuEye,
  LuActivity,
  LuFilter,
} from "react-icons/lu";

import PageHeader from "@/shared/components/ui/page/PageHeader";
import Container from "@/shared/components/ui/containers/Container";
import SearchBar from "@/shared/components/ui/search/SearchBar";
import SelectDropdown from "@/shared/components/ui/dropdown/SelectDropdown";
import ViewModeToggle from "@/shared/components/ui/view-mode-toggle/ViewModeToggle";
import DataTable from "@/shared/components/ui/table/DataTable";
import Button from "@/shared/components/ui/buttons/Button";
import Chip from "@/shared/components/ui/chip/Chip";
import Pagination from "@/shared/components/ui/pagination/Pagination";
import { KPIGrid, KPICard } from "@/shared/components/ui/kpi";

import { useTrainerAssignedMembers } from "../hooks/use-trainer-assigned-members";
import type { AssignedMemberItem } from "../types/trainer.types";

const statusFilterOptions = [
  { value: "all", label: "All Statuses" },
  { value: "active", label: "Active Roster" },
  { value: "expired", label: "Expired" },
  { value: "upcoming", label: "Upcoming" },
];

const GRID_PAGE_SIZE = 9;

export const TrainerAssignedMembers = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const trainerId = searchParams.get("trainerId") || undefined;

    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [viewMode, setViewMode] = useState<string>("grid");
    const [gridPage, setGridPage] = useState(1);

    const { data: response, isLoading, isError, error, refetch } = useTrainerAssignedMembers({
      trainerId,
      search: searchQuery.trim() || undefined,
      status: statusFilter !== "all" ? statusFilter : undefined,
    });

    const buildAttendanceUrl = (memberId?: string) => {
      const params = new URLSearchParams();
      if (trainerId) params.set("trainerId", trainerId);
      if (memberId) params.set("memberId", memberId);
      const qs = params.toString();
      return qs ? `/trainer/members-attendance?${qs}` : "/trainer/members-attendance";
    };

    const members = useMemo(() => response?.data?.members ?? [], [response?.data?.members]);

    // Fallback client-side filtering
    const filteredMembers = useMemo(() => {
      return members.filter((member) => {
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          member.fullName?.toLowerCase().includes(q) ||
          member.userId?.toLowerCase().includes(q) ||
          member.email?.toLowerCase().includes(q) ||
          member.phone?.includes(q);

        const status = (member.assignment?.status || "ACTIVE").toLowerCase();
        const matchesStatus =
          statusFilter === "all" ||
          status === statusFilter.toLowerCase();

        return matchesSearch && matchesStatus;
      });
    }, [members, searchQuery, statusFilter]);

    useEffect(() => {
      setGridPage(1);
    }, [filteredMembers.length]);

    const paginatedGridMembers = useMemo(() => {
      const start = (gridPage - 1) * GRID_PAGE_SIZE;
      return filteredMembers.slice(start, start + GRID_PAGE_SIZE);
    }, [filteredMembers, gridPage]);

    const stats = useMemo(() => {
      const total = members.length;
      const active = members.filter(
        (m) => (m.assignment?.status || "ACTIVE").toUpperCase() === "ACTIVE"
      ).length;
      const inGymToday = members.filter(
        (m) => m.todayAttendance?.status === "Checked In" || m.todayAttendance?.status === "Present"
      ).length;

      return { total, active, inGymToday };
    }, [members]);

    const formatTime = (isoString?: string | null) => {
      if (!isoString) return "";
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    // Table columns definition
    const columns: GridColDef<AssignedMemberItem>[] = useMemo(
      () => [
        {
          field: "member",
          headerName: "Member",
          flex: 1.3,
          minWidth: 200,
          renderCell: (params) => {
            const row = params.row;
            const initials = row.fullName?.trim()?.slice(0, 2).toUpperCase() || "MB";
            return (
              <div className="flex items-center gap-3 h-full w-full min-w-0 leading-normal">
                {row.profileImage ? (
                  <img
                    src={row.profileImage}
                    alt={row.fullName}
                    className="w-9 h-9 rounded-xl object-cover ring-2 ring-indigo-500/20 shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/20 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 border border-indigo-400/35 flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
                    {initials}
                  </div>
                )}
                <div className="flex flex-col justify-center min-w-0">
                  <span className="font-semibold text-sm text-slate-800 dark:text-white truncate leading-tight">
                    {row.fullName}
                  </span>
                  <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-mono font-medium leading-tight mt-0.5">
                    {row.userId}
                  </span>
                </div>
              </div>
            );
          },
        },
        {
          field: "contact",
          headerName: "Contact",
          flex: 1.3,
          minWidth: 190,
          renderCell: (params) => {
            const row = params.row;
            return (
              <div className="flex flex-col justify-center text-xs text-slate-600 dark:text-slate-300 h-full w-full min-w-0 leading-snug">
                <span className="truncate">{row.email || "-"}</span>
                <span className="text-slate-400 font-mono text-[11px] mt-0.5 truncate">
                  {row.phone || "-"}
                </span>
              </div>
            );
          },
        },
        {
          field: "plans",
          headerName: "Assigned Plans",
          flex: 1.6,
          minWidth: 230,
          renderCell: (params) => {
            const row = params.row;
            return (
              <div className="flex flex-col justify-center gap-1 h-full w-full min-w-0 leading-snug py-1">
                {row.membershipPlan ? (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 truncate leading-tight">
                    {row.membershipPlan.planName || row.membershipPlan.name}
                  </span>
                ) : (
                  <span className="text-xs text-slate-400 leading-tight">
                    No membership plan
                  </span>
                )}
                {(row.workoutPlan || row.dietPlan) && (
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-600 dark:text-slate-300 min-w-0">
                    {row.workoutPlan && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 truncate max-w-28.75 leading-tight">
                        <LuDumbbell className="w-2.5 h-2.5 text-indigo-500 shrink-0" />
                        <span className="truncate">
                          {row.workoutPlan.planName || row.workoutPlan.name}
                        </span>
                      </span>
                    )}
                    {row.dietPlan && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 truncate max-w-28.75 leading-tight">
                        <LuSalad className="w-2.5 h-2.5 text-emerald-500 shrink-0" />
                        <span className="truncate">
                          {row.dietPlan.planName || row.dietPlan.name}
                        </span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          },
        },
        {
          field: "todayAttendance",
          headerName: "Today's Status",
          flex: 1,
          minWidth: 150,
          headerAlign: "center",
          align: "center",
          renderCell: (params) => {
            const att = params.row.todayAttendance;
            if (!att) {
              return (
                <div className="flex items-center justify-center h-full w-full">
                  <Chip label="Not Visited" variant="gray" size="xs" />
                </div>
              );
            }
            if (att.status === "Checked In" || att.status === "Present") {
              return (
                <div className="flex items-center justify-center h-full w-full">
                  <Chip
                    label={`In Gym (${formatTime(att.checkIn)})`}
                    variant="active"
                    dot
                    size="xs"
                  />
                </div>
              );
            }
            return (
              <div className="flex items-center justify-center h-full w-full">
                <Chip
                  label={`Completed (${att.durationMinutes || 0}m)`}
                  variant="blue"
                  size="xs"
                />
              </div>
            );
          },
        },
        {
          field: "status",
          headerName: "Roster Status",
          flex: 0.8,
          minWidth: 115,
          headerAlign: "center",
          align: "center",
          renderCell: (params) => {
            const status = (params.row.assignment?.status || "ACTIVE").toUpperCase();
            const isAct = status === "ACTIVE";
            return (
              <div className="flex items-center justify-center h-full w-full">
                <Chip
                  label={status}
                  variant={isAct ? "active" : "danger"}
                  dot
                  size="xs"
                />
              </div>
            );
          },
        },
        {
          field: "actions",
          headerName: "Action",
          width: 120,
          sortable: false,
          filterable: false,
          headerAlign: "center",
          align: "center",
          renderCell: (params) => {
            return (
              <div className="flex items-center justify-center h-full w-full leading-normal">
                <button
                  type="button"
                  onClick={() => navigate(`/member/${params.row.userId}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 border border-indigo-200/80 dark:border-indigo-400/35 transition-all cursor-pointer leading-tight"
                >
                  <LuEye className="w-3.5 h-3.5" />
                  <span>Details</span>
                </button>
              </div>
            );
          },
        },
      ],
      [navigate]
    );

    return (
      <div className="flex flex-col gap-6 w-full pb-10 animate-fadeIn">
        {/* Header */}
        <PageHeader
          title="Assigned Members"
          description="Review training schedules, assigned diet & workout plans, and daily gym attendance for your members."
        >
          <Button
            onClick={() => navigate(buildAttendanceUrl())}
            variant="black"
            size="sm"
            className="rounded-xl! font-semibold!"
          >
            <LuCalendarCheck2 className="w-4 h-4 mr-1.5" />
            Attendance Logs
          </Button>
        </PageHeader>

        {/* KPI Counters Banner */}
        <KPIGrid columns={3}>
          <KPICard
            title="Total Assigned"
            value={isLoading ? "..." : stats.total.toLocaleString()}
            icon={LuUsers}
            color="blue"
          />
          <KPICard
            title="Active Members"
            value={isLoading ? "..." : stats.active.toLocaleString()}
            icon={LuActivity}
            color="emerald"
          />
          <KPICard
            title="In Gym Today"
            value={isLoading ? "..." : stats.inGymToday.toLocaleString()}
            icon={LuCalendarCheck2}
            color="amber"
          />
        </KPIGrid>

        {/* Filter and View Controls Toolbar */}
        <Container
          variant="secondary"
          className="w-full! max-w-full! mx-0! flex flex-col md:flex-row justify-between items-stretch md:items-center p-3.5! sm:p-3! gap-3.5 rounded-2xl! shadow-xs relative! z-30! overflow-visible!"
        >
          <div className="flex-1 min-w-0">
            <SearchBar
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery("")}
              placeholder="Search by name, ID, phone..."
              containerClassName="w-full! md:w-[368px]!"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 justify-end">
            <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
            <SelectDropdown
              options={statusFilterOptions}
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              icon={<LuFilter className="w-4 h-4" />}
            />
          </div>
        </Container>

        {/* Main Content Area */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 rounded-full border-3 border-indigo-600 border-t-transparent animate-spin" />
            <span className="text-sm font-semibold text-slate-500">Loading your assigned members...</span>
          </div>
        ) : isError ? (
          <Container variant="secondary" className="w-full! max-w-full! mx-0! p-8 text-center rounded-2xl border-rose-200">
            <p className="text-sm font-semibold text-rose-600">
              {error instanceof Error ? error.message : "Failed to load assigned members."}
            </p>
            <Button onClick={() => refetch()} variant="secondary" size="sm" className="mt-4">
              Try Again
            </Button>
          </Container>
        ) : filteredMembers.length === 0 ? (
          <Container
            variant="secondary"
            className="w-full! max-w-full! mx-0! p-12 text-center rounded-3xl border-dashed border-2 border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-3"
          >
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center text-2xl">
              <LuUsers />
            </div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-white">No Members Found</h4>
            <p className="text-sm text-slate-500 max-w-sm">
              {searchQuery
                ? `No assigned members match your query "${searchQuery}".`
                : "You do not have any members assigned to your roster yet."}
            </p>
          </Container>
        ) : viewMode === "list" ? (
          /* Table View */
          <div className="relative z-0 w-full">
            <Container
              variant="secondary"
              className="w-full! max-w-full! mx-0! p-0! overflow-hidden rounded-2xl! flex-col shadow-xs"
            >
              <DataTable
                rows={filteredMembers}
                columns={columns}
                getRowId={(row) => row._id || row.userId}
                pageSize={10}
                rowHeight={64}
                height={550}
                className="border-none! rounded-none! shadow-none! bg-transparent!"
              />
            </Container>
          </div>
        ) : (
          /* Cards Grid View */
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {paginatedGridMembers.map((member) => {
              const initials = member.fullName?.trim()?.slice(0, 2).toUpperCase() || "MB";
              const att = member.todayAttendance;
              const assignment = member.assignment;
              const isAct = (assignment?.status || "ACTIVE").toUpperCase() === "ACTIVE";

              return (
                <div
                  key={member._id || member.userId}
                  className="group relative flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all duration-300 shadow-xs hover:shadow-xl hover:-translate-y-1"
                >
                  <div>
                    {/* Top Bar: Profile & Roster Status */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        {member.profileImage ? (
                          <img
                            src={member.profileImage}
                            alt={member.fullName}
                            className="w-13 h-13 rounded-2xl object-cover ring-2 ring-indigo-500/20 group-hover:ring-indigo-500 transition-all"
                          />
                        ) : (
                          <div className="w-13 h-13 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                            {initials}
                          </div>
                        )}
                        <div>
                          <h4 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {member.fullName}
                          </h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                              {member.userId}
                            </span>
                            <span className="text-slate-300 dark:text-slate-700">•</span>
                            <span className="text-xs text-slate-500 capitalize">{member.gender}</span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border shrink-0 ${
                          isAct
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border-emerald-300/40"
                            : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300 border-rose-300/40"
                        }`}
                      >
                        {assignment?.status || "ACTIVE"}
                      </span>
                    </div>

                    {/* Contact Snippets */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/70 flex flex-col gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-2">
                        <LuMail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{member.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <LuPhone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono">{member.phone}</span>
                      </div>
                    </div>

                    {/* Assigned Plans Badges */}
                    <div className="mt-4 flex flex-col gap-2 bg-slate-50/80 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-200/50 dark:border-slate-800">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-medium">Membership:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {member.membershipPlan?.planName || member.membershipPlan?.name || "None"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-medium flex items-center gap-1">
                          <LuDumbbell className="w-3 h-3 text-indigo-500" /> Workout:
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-300 text-[11px] truncate max-w-37.5">
                          {member.workoutPlan?.planName || member.workoutPlan?.name || "Default"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-medium flex items-center gap-1">
                          <LuSalad className="w-3 h-3 text-emerald-500" /> Diet:
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-300 text-[11px] truncate max-w-37.5">
                          {member.dietPlan?.planName || member.dietPlan?.name || "Default"}
                        </span>
                      </div>
                    </div>

                    {/* Today's Gym Attendance Status */}
                    <div className="mt-3 flex items-center justify-between px-3 py-2 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100/60 dark:border-indigo-900/30 text-xs">
                      <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                        <LuClock className="w-3.5 h-3.5 text-indigo-500" />
                        Today's Gym:
                      </span>
                      {att ? (
                        att.status === "Checked In" || att.status === "Present" ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            In Gym ({formatTime(att.checkIn)})
                          </span>
                        ) : (
                          <span className="font-semibold text-blue-600 dark:text-blue-400">
                            Checked Out ({att.durationMinutes || 0}m)
                          </span>
                        )
                      ) : (
                        <span className="text-slate-400 font-medium italic">No attendance</span>
                      )}
                    </div>
                  </div>

                  {/* Card Actions Footer */}
                  <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/member/${member.userId}`)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-xs transition-colors cursor-pointer"
                    >
                      <LuEye className="w-3.5 h-3.5" />
                      <span>View Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(buildAttendanceUrl(member.userId))}
                      title="View Attendance Logs"
                      className="p-2 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-700 dark:text-indigo-100 border border-indigo-400/35 transition-colors cursor-pointer"
                    >
                      <LuCalendarCheck2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
            </div>

            <Pagination
              currentPage={gridPage}
              totalItems={filteredMembers.length}
              pageSize={GRID_PAGE_SIZE}
              onPageChange={setGridPage}
              itemLabel="members"
            />
          </div>
        )}
      </div>
    );
  };

  export default TrainerAssignedMembers;
