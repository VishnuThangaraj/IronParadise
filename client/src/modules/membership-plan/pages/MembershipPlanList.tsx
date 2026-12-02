import { useMemo } from "react";
import { FiPlus } from "react-icons/fi";
import { LuFilter } from "react-icons/lu";

import Button from "@/shared/components/ui/buttons/Button";
import DataTable from "@/shared/components/ui/table/DataTable";
import PageHeader from "@/shared/components/ui/page/PageHeader";
import SearchBar from "@/shared/components/ui/search/SearchBar";
import DeleteModal from "@/shared/components/ui/modals/DeleteModal";
import Container from "@/shared/components/ui/containers/Container";
import SelectDropdown from "@/shared/components/ui/dropdown/SelectDropdown";
import ViewModeToggle from "@/shared/components/ui/view-mode-toggle/ViewModeToggle";

import useMembershipPlan from "@/modules/membership-plan/hooks/use-membership-plan";
import MembershipPlanKPI from "@/modules/membership-plan/components/MembershipPlanKPI";
import MembershipPlanGrid from "@/modules/membership-plan/components/MembershipPlanGrid";
import useMembershipPlanDelete from "@/modules/membership-plan/hooks/use-membership-plan.delete";
import { getMembershipPlanColumns } from "@/modules/membership-plan/constants/membership-plan.columns";

const statusFilterOptions = [
  { value: "all", label: "All Statuses" },
  { value: "active", label: "Active Plans" },
  { value: "inactive", label: "Inactive Plans" },
];

const MembershipPlanList = () => {
  const {
    loading,
    viewMode,
    setViewMode,
    searchQuery,
    statusFilter,
    setStatusFilter,
    filteredRows,
    setSearchQuery,
    handleNavigateToAdd,
    handleNavigateToEdit,
    handleNavigateToView,
  } = useMembershipPlan();

  const {
    isDeleting,
    openDeletePlanModal,
    setOpenDeletePlanModal,
    handleDeletePlanClick,
    handleDeletePlan,
  } = useMembershipPlanDelete();

  const columns = useMemo(
    () =>
      getMembershipPlanColumns({
        onView: handleNavigateToView,
        onEdit: handleNavigateToEdit,
        onDelete: handleDeletePlanClick,
      }),
    [handleNavigateToView, handleNavigateToEdit, handleDeletePlanClick],
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Membership Plan"
        description="Manage your gym's membership plans and pricing."
      >
        <div className="justify-center align-center">
          <Button
            variant="black"
            className="font-semibold text-sm px-4!"
            onClick={handleNavigateToAdd}
            aria-label="Add Membership Plan"
          >
            <div className="flex justify-between items-center gap-2">
              <FiPlus /> <span>Add Plan</span>
            </div>
          </Button>
        </div>
      </PageHeader>
      {/* KPI */}
      <MembershipPlanKPI />
      <Container
        variant="secondary"
        className="w-full! max-w-full! mx-0! flex flex-col md:flex-row justify-between items-stretch md:items-center p-3.5! sm:p-3! gap-3.5 rounded-2xl! shadow-xs relative! z-30! overflow-visible!"
      >
        <div className="flex-1 min-w-0">
          <SearchBar
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery("")}
            placeholder="Search plans by name or duration..."
            containerClassName="w-full! md:w-[368px]!"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 justify-end">
          {/* View Mode */}
          <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
          {/* Filters */}
          <SelectDropdown
            options={statusFilterOptions}
            value={statusFilter}
            onChange={setStatusFilter}
            icon={<LuFilter className="w-4 h-4" />}
          />
        </div>
      </Container>

      {/* Data Table */}
      <div className="relative z-0">
        {viewMode === "grid" ? (
          <MembershipPlanGrid
            loading={loading}
            rows={filteredRows}
            deletePlan={handleDeletePlanClick}
            editPlan={handleNavigateToEdit}
            viewPlan={handleNavigateToView}
          />
        ) : (
          <Container
            variant="secondary"
            className="w-full! max-w-full! mx-0! p-0! overflow-hidden rounded-2xl! flex-col shadow-xs"
          >
            <DataTable
              loading={loading}
              rows={filteredRows}
              columns={columns}
              getRowId={(row) => row.membershipPlanId}
              className="border-none! rounded-none! shadow-none! bg-transparent!"
            />
          </Container>
        )}
      </div>

      {/* Plan Deletion Confirmation Modal */}
      <DeleteModal
        open={openDeletePlanModal}
        loading={isDeleting}
        onClose={() => setOpenDeletePlanModal(false)}
        onConfirm={handleDeletePlan}
        title="Delete Membership Plan"
        content="Are you sure you want to delete this membership plan? This action cannot be undone."
      />
    </div>
  );
};

export default MembershipPlanList;
