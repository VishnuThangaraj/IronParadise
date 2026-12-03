import { useMemo } from "react";
import {
  LuReceipt,
  LuIndianRupee,
  LuCreditCard,
  LuFilter,
  LuCalendar,
} from "react-icons/lu";

import Container from "@/shared/components/ui/containers/Container";
import SearchBar from "@/shared/components/ui/search/SearchBar";
import SelectDropdown from "@/shared/components/ui/dropdown/SelectDropdown";
import DataTable from "@/shared/components/ui/table/DataTable";
import { KPIGrid, KPICard } from "@/shared/components/ui/kpi";

import useMemberTransactions from "../hooks/use-member-transactions";
import getMemberTransactionsColumns from "../constants/member-transactions.columns";
import MemberInvoiceModal from "./MemberInvoiceModal";

const paymentMethodOptions = [
  { value: "all", label: "All Payment Modes" },
  { value: "UPI", label: "UPI / QR Code" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "CASH", label: "Cash" },
  { value: "CARD", label: "Card / POS" },
  { value: "OTHER", label: "Other" },
];

export const MemberTransactionsTab = () => {
  const {
    receipts,
    isLoading,
    searchQuery,
    setSearchQuery,
    paymentMethodFilter,
    setPaymentMethodFilter,
    monthFilter,
    setMonthFilter,
    metrics,
    selectedReceipt,
    invoiceModalOpen,
    handleOpenInvoice,
    handleCloseInvoice,
  } = useMemberTransactions();

  const columns = useMemo(
    () =>
      getMemberTransactionsColumns({
        onPrintInvoice: handleOpenInvoice,
      }),
    [handleOpenInvoice],
  );

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* 1. Transaction Metric Stat Cards */}
      <KPIGrid columns={4}>
        {/* Total Collected */}
        <KPICard
          title="Total Fee Receipts"
          value={isLoading ? "..." : `₹${metrics.totalCollected.toLocaleString("en-IN")}`}
          icon={LuIndianRupee}
          color="emerald"
        />

        {/* UPI Payments */}
        <KPICard
          title="UPI / Digital Mode"
          value={isLoading ? "..." : `₹${metrics.upiTotal.toLocaleString("en-IN")}`}
          icon={LuCreditCard}
          color="indigo"
        />

        {/* Bank Transfers */}
        <KPICard
          title="Bank / NEFT / IMPS"
          value={isLoading ? "..." : `₹${metrics.bankTransferTotal.toLocaleString("en-IN")}`}
          icon={LuReceipt}
          color="amber"
        />

        {/* Cash / POS Cards */}
        <KPICard
          title="Cash & POS Payments"
          value={isLoading ? "..." : `₹${metrics.cashCardTotal.toLocaleString("en-IN")}`}
          icon={LuCalendar}
          color="blue"
        />
      </KPIGrid>

      {/* 2. Search and Filter Toolbar */}
      <Container
        variant="secondary"
        className="w-full! max-w-full! mx-0! flex flex-col md:flex-row justify-between items-stretch md:items-center p-3.5! sm:p-3! gap-3.5 rounded-2xl! shadow-xs relative! z-30! overflow-visible!"
      >
        <div className="flex-1 min-w-0">
          <SearchBar
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery("")}
            placeholder="Search by receipt ID, member name, ref, or plan..."
            containerClassName="w-full! md:w-[368px]!"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 justify-end">
          {/* Payment Month & Year Picker */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-800/90 backdrop-blur-md hover:border-slate-300 dark:hover:border-slate-600 transition-all text-xs font-semibold text-slate-800 dark:text-slate-100 shadow-xs h-9">
            <LuCalendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="month"
              value={monthFilter === "all" ? "" : monthFilter}
              onChange={(e) => setMonthFilter(e.target.value || "all")}
              className="bg-transparent text-slate-700 dark:text-slate-200 text-xs font-medium outline-hidden cursor-pointer"
              aria-label="Filter by payment month and year"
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

          {/* Payment Method filter */}
          <SelectDropdown
            value={paymentMethodFilter}
            onChange={setPaymentMethodFilter}
            options={paymentMethodOptions}
            icon={<LuFilter className="w-4 h-4" />}
            placeholder="Payment Mode"
          />
        </div>
      </Container>

      {/* 3. Data Table */}
      <Container
        variant="secondary"
        className="w-full! max-w-full! p-0! overflow-hidden rounded-2xl! flex-col shadow-xs"
      >
        <DataTable<any>
          rows={receipts}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => row._id || row.receiptNumber}
          className="border-none! rounded-none! shadow-none! bg-transparent!"
          height={560}
          disableRowSelectionOnClick
        />
      </Container>

      {/* 4. Invoice Print Preview Modal */}
      <MemberInvoiceModal
        open={invoiceModalOpen}
        receipt={selectedReceipt}
        onClose={handleCloseInvoice}
      />
    </div>
  );
};

export default MemberTransactionsTab;
