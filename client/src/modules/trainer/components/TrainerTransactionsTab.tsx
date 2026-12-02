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

import useTrainerTransactions from "../hooks/use-trainer-transactions";
import getTrainerTransactionsColumns from "../constants/trainer-transactions.columns";
import TrainerInvoiceModal from "./TrainerInvoiceModal";
import type { Trainer } from "../types/trainer.types";

export interface TrainerTransactionsTabProps {
  trainers: Trainer[];
}

const paymentMethodOptions = [
  { value: "all", label: "All Payment Modes" },
  { value: "UPI", label: "UPI / QR Code" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "CASH", label: "Cash" },
  { value: "CHEQUE", label: "Cheque" },
  { value: "OTHER", label: "Other" },
];

const TrainerTransactionsTab = ({ trainers }: TrainerTransactionsTabProps) => {
  const {
    receipts,
    isLoading,
    searchQuery,
    setSearchQuery,
    paymentMethodFilter,
    setPaymentMethodFilter,
    salaryMonthFilter,
    setSalaryMonthFilter,
    metrics,
    selectedReceipt,
    invoiceModalOpen,
    handleOpenInvoice,
    handleCloseInvoice,
  } = useTrainerTransactions({ trainers });

  const columns = useMemo(
    () =>
      getTrainerTransactionsColumns({
        onPrintInvoice: handleOpenInvoice,
      }),
    [handleOpenInvoice],
  );

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* 1. Transaction Summary KPIs */}
      <KPIGrid columns={3}>
        <KPICard
          title="Total Disbursed"
          value={isLoading ? "..." : `₹${metrics.totalDisbursed.toLocaleString("en-IN")}`}
          icon={LuIndianRupee}
          color="emerald"
        />

        <KPICard
          title="Total Transactions"
          value={isLoading ? "..." : metrics.totalCount}
          icon={LuReceipt}
          color="indigo"
        />

        <KPICard
          title="Average Payout"
          value={isLoading ? "..." : `₹${metrics.averagePayout.toLocaleString("en-IN")}`}
          icon={LuCreditCard}
          color="blue"
        />
      </KPIGrid>

      {/* 2. Search & Filters Toolbar */}
      <Container
        variant="secondary"
        className="w-full! max-w-full! mx-0! flex flex-col md:flex-row justify-between items-stretch md:items-center p-3.5! sm:p-3! gap-3.5 rounded-2xl! shadow-xs relative! z-30! overflow-visible!"
      >
        <div className="flex-1 min-w-0">
          <SearchBar
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery("")}
            placeholder="Search by receipt #, trainer name, staff ID, or txn ref..."
            containerClassName="w-full! md:w-[368px]!"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 justify-end">
          {/* Salary Month & Year Picker */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-800/90 backdrop-blur-md hover:border-slate-300 dark:hover:border-slate-600 transition-all text-xs font-semibold text-slate-800 dark:text-slate-100 shadow-xs h-9">
            <LuCalendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="month"
              value={salaryMonthFilter === "all" ? "" : salaryMonthFilter}
              onChange={(e) => setSalaryMonthFilter(e.target.value || "all")}
              className="bg-transparent text-slate-700 dark:text-slate-200 text-xs font-medium outline-hidden cursor-pointer"
              aria-label="Filter by salary month and year"
            />
            {salaryMonthFilter !== "all" && (
              <button
                type="button"
                onClick={() => setSalaryMonthFilter("all")}
                className="text-[10px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 ml-1 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Payment Method Filter */}
          <SelectDropdown
            options={paymentMethodOptions}
            value={paymentMethodFilter}
            onChange={setPaymentMethodFilter}
            icon={<LuFilter className="w-4 h-4" />}
          />
        </div>
      </Container>

      {/* 3. Transactions Data Table */}
      <Container
        variant="secondary"
        className="w-full! max-w-full! p-0! overflow-hidden rounded-2xl! flex-col shadow-xs"
      >
        <DataTable
          loading={isLoading}
          rows={receipts}
          columns={columns}
          getRowId={(row) => row._id || row.receiptNumber}
          className="border-none! rounded-none! shadow-none! bg-transparent!"
          height={560}
        />
      </Container>

      {/* 4. Official Printable Invoice Modal */}
      <TrainerInvoiceModal
        open={invoiceModalOpen}
        receipt={selectedReceipt}
        onClose={handleCloseInvoice}
      />
    </div>
  );
};

export default TrainerTransactionsTab;
