import { useState, useEffect, useMemo } from "react";
import {
  LuCalendar,
  LuEye,
  LuMail,
  LuPencil,
  LuPhone,
  LuShieldCheck,
  LuTrash2,
  LuUser,
  LuUsers,
} from "react-icons/lu";

import Button from "@/shared/components/ui/buttons/Button";
import Chip from "@/shared/components/ui/chip/Chip";
import Container from "@/shared/components/ui/containers/Container";
import Pagination from "@/shared/components/ui/pagination/Pagination";
import Tooltip from "@/shared/components/ui/tooltip/Tooltip";
import MemberAvatar from "./MemberAvatar";

import type { Member } from "../types/member.types";

export interface MemberGridProps {
  rows: Member[];
  loading?: boolean;
  onView?: (userId: string) => void;
  onEdit?: (userId: string) => void;
  onDelete?: (userId: string) => void;
}

const getMemberStatusChip = (member: Member) => {
  if (!member.isActive) {
    return <Chip variant="inactive" size="xs" dot label="INACTIVE" />;
  }
  return <Chip variant="active" size="xs" dot label="ACTIVE" />;
};

const getAssignmentChip = (member: Member) => {
  const status = member.assignment?.status;
  if (!status) return null;

  switch (status) {
    case "ACTIVE":
      return (
        <Chip
          variant="primary"
          size="xs"
          label="Active Plan"
          className="bg-indigo-500/20! text-indigo-700! dark:text-indigo-100! border-indigo-400/35!"
        />
      );
    case "EXPIRED":
      return <Chip variant="warning" size="xs" label="Plan Expired" />;
    case "CANCELLED":
      return <Chip variant="danger" size="xs" label="Plan Cancelled" />;
    default:
      return null;
  }
};

const formatDate = (dateValue?: string) => {
  if (!dateValue) return "-";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const PAGE_SIZE = 9;

const MemberGrid = ({
  rows = [],
  loading = false,
  onView,
  onEdit,
  onDelete,
}: MemberGridProps) => {
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [rows.length]);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return rows.slice(start, start + PAGE_SIZE);
  }, [rows, currentPage]);

  if (loading && rows.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={`member-skeleton-${index}`}
            className="h-64 rounded-2xl bg-slate-100 dark:bg-slate-800/40 animate-pulse border border-slate-200/50 dark:border-white/5"
          />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <Container
        variant="secondary"
        className="w-full! max-w-full! mx-0! p-12! rounded-2xl! flex flex-col items-center justify-center text-center gap-3"
      >
        <LuUsers className="w-10 h-10 text-slate-400 stroke-1" />
        <h4 className="text-base font-bold text-slate-700 dark:text-slate-300">
          No Members Found
        </h4>
        <p className="text-xs text-slate-400 max-w-sm">
          No members match your current search or status filter. Try adjusting
          your filters or add a new member.
        </p>
      </Container>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full">
        {paginatedRows.map((member) => {
          const genderLabel = member.gender
            ? member.gender.charAt(0).toUpperCase() + member.gender.slice(1)
            : "-";
          const assignmentChip = getAssignmentChip(member);

          return (
            <Container
              key={member.userId || member._id}
              variant="secondary"
              className="w-full! max-w-none! mx-0! flex-col justify-between p-6! gap-4 rounded-2xl! group hover:z-30 hover:border-indigo-500/40 dark:hover:border-indigo-500/40 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 dark:hover:shadow-black/40 hover:-translate-y-0.5"
            >
              {/* Top Content */}
              <div className="flex flex-col gap-4">
                {/* Header: Avatar, Name, ID & Status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <MemberAvatar
                      profileImage={member.profileImage}
                      name={member.fullName}
                      size="md"
                    />

                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate tracking-tight">
                        {member.fullName}
                      </h3>
                      <p className="text-xs font-mono text-slate-400 dark:text-slate-500 truncate">
                        {member.userId}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">{getMemberStatusChip(member)}</div>
                </div>

                {/* Meta Details */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 min-w-0">
                    <LuUser className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="truncate">{genderLabel}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 min-w-0">
                    <LuCalendar className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">
                      Joined {formatDate(member.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 min-w-0">
                    <LuPhone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{member.phone || "-"}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 min-w-0">
                    <LuShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="truncate">
                      {member.assignment?.endDate
                        ? `Ends ${formatDate(member.assignment.endDate)}`
                        : "No expiry"}
                    </span>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 min-w-0">
                  <LuMail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{member.email || "-"}</span>
                </div>

                {/* Assignment / Plan Badges */}
                <div className="flex flex-wrap items-center gap-1.5 min-h-6">
                  {assignmentChip ? (
                    <>
                      {assignmentChip}
                      {member.assignment?.trainerId && (
                        <Chip
                          variant="secondary"
                          size="xs"
                          label={`Trainer: ${member.assignment.trainerId}`}
                        />
                      )}
                    </>
                  ) : (
                    <span className="text-[11px] text-slate-400">
                      No active plan assigned
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-white/5">
                <Button
                  size="sm"
                  className="flex-1 font-semibold"
                  loading={loading}
                  variant="transparent"
                  onClick={() => onView?.(member.userId)}
                  aria-label="View Details"
                >
                  <LuEye size={15} className="shrink-0" />
                  <span>View Details</span>
                </Button>
                <Tooltip title="Edit Member">
                  <Button
                    size="sm"
                    variant="green"
                    loading={loading}
                    onClick={() => onEdit?.(member.userId)}
                    aria-label="Edit Member"
                  >
                    <LuPencil size={14} className="shrink-0" />
                  </Button>
                </Tooltip>
                <Tooltip title="Delete Member">
                  <Button
                    size="sm"
                    variant="red"
                    loading={loading}
                    onClick={() => onDelete?.(member.userId)}
                    aria-label="Delete Member"
                  >
                    <LuTrash2 size={14} className="shrink-0" />
                  </Button>
                </Tooltip>
              </div>
            </Container>
          );
        })}
      </div>

      <Pagination
        currentPage={currentPage}
        totalItems={rows.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
        itemLabel="members"
      />
    </div>
  );
};

export default MemberGrid;
