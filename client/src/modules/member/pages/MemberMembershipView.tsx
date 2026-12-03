import { useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import {
  LuCreditCard,
  LuCalendar,
  LuShieldCheck,
  LuIndianRupee,
  LuReceipt,
  LuClock,
  LuCircleAlert,
  LuPrinter,
  LuCheck,
  LuCrown,
  LuTag,
} from "react-icons/lu";

import PageHeader from "@/shared/components/ui/page/PageHeader";
import Container from "@/shared/components/ui/containers/Container";
import DataTable from "@/shared/components/ui/table/DataTable";
import Tooltip from "@/shared/components/ui/tooltip/Tooltip";
import { KPIGrid, KPICard } from "@/shared/components/ui/kpi";

import { useMemberSelfDetails } from "../hooks/use-member-self-details";
import { useMemberSelfPayments } from "../hooks/use-member-self-payments";
import MemberInvoiceModal from "../components/MemberInvoiceModal";
import type { MemberSelfReceiptItem } from "../types/member.types";
import type {
  MemberPaymentMethod,
  MemberPaymentReceipt,
  MemberPaymentStatus,
} from "../types/member-payment.types";

export const MemberMembershipView = () => {
  const { data: detailsRes, isLoading: detailsLoading } = useMemberSelfDetails();
  const { data: paymentsRes, isLoading: paymentsLoading } =
    useMemberSelfPayments();

  const [selectedReceipt, setSelectedReceipt] =
    useState<MemberPaymentReceipt | null>(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  const details = detailsRes?.data;
  const user = details?.user as Record<string, any> | undefined;
  const membershipPlan = details?.membershipPlan as Record<string, any> | null;
  const assignment = details?.assignment;

  const payments = useMemo(
    () => paymentsRes?.data?.payments ?? [],
    [paymentsRes?.data?.payments],
  );
  const receipts = useMemo(
    () => paymentsRes?.data?.receipts ?? [],
    [paymentsRes?.data?.receipts],
  );

  // Aggregate Payment Summary
  const summary = useMemo(() => {
    let totalPaid = 0;
    let totalDue = 0;
    let status = "PAID";

    if (payments.length > 0) {
      totalPaid = payments.reduce((acc, p) => acc + (p.amountPaid || 0), 0);
      totalDue = payments.reduce((acc, p) => acc + (p.amountDue || 0), 0);
      status = payments[0]?.paymentStatus || (totalDue > 0 ? "PARTIAL" : "PAID");
    }

    return { totalPaid, totalDue, status };
  }, [payments]);

  const formatDate = (isoString?: string | null) => {
    if (!isoString) return "-";
    const date = new Date(isoString);
    return date.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getDaysRemaining = (endDate?: string | null) => {
    if (!endDate) return 0;
    const end = new Date(endDate);
    const now = new Date();
    const diff = Math.ceil(
      (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );
    return Math.max(0, diff);
  };

  const daysRemaining = getDaysRemaining(assignment?.endDate);
  const planCode =
    assignment?.membershipPlanId ||
    membershipPlan?.membershipPlanId ||
    membershipPlan?.planId ||
    "N/A";
  const planFeatures: string[] = Array.isArray(membershipPlan?.features)
    ? membershipPlan.features
    : [];
  const isRenewalSoon = daysRemaining > 0 && daysRemaining <= 7;

  const handleOpenInvoice = (rawReceipt: MemberSelfReceiptItem) => {
    const rawAny = rawReceipt as unknown as Record<string, any>;
    const matchedPayment = payments[0] as unknown as Record<string, any> | undefined;
    const method = String(
      rawReceipt.paymentMethod || "CASH",
    ).toUpperCase() as MemberPaymentMethod;

    const invoiceReceipt: MemberPaymentReceipt = {
      _id: rawReceipt._id,
      receiptNumber:
        rawReceipt.receiptNumber || rawReceipt._id?.slice(-8).toUpperCase(),
      paymentId: String(rawAny.paymentId || matchedPayment?._id || ""),
      userId: rawReceipt.userId || user?.userId || "",
      fullName: user?.fullName,
      email: user?.email,
      phoneNumber: user?.phone,
      profileImage: user?.profileImage,
      planName:
        membershipPlan?.planName ||
        membershipPlan?.name ||
        "Gym Membership Subscription",
      amountPaid: rawReceipt.amountPaid ?? 0,
      paymentDate: rawReceipt.paymentDate,
      paymentMethod: method,
      referenceNumber:
        rawReceipt.transactionReference || rawAny.referenceNumber,
      remarks: rawReceipt.notes || rawAny.remarks,
      assignmentId: assignment?.assignmentId || null,
      totalAmount:
        typeof matchedPayment?.totalAmount === "number"
          ? matchedPayment.totalAmount
          : summary.totalPaid + summary.totalDue,
      amountDue: summary.totalDue,
      paymentStatus: (summary.status as MemberPaymentStatus) || "PAID",
    };

    setSelectedReceipt(invoiceReceipt);
    setInvoiceModalOpen(true);
  };

  const handleCloseInvoice = () => {
    setInvoiceModalOpen(false);
    setSelectedReceipt(null);
  };

  const columns: GridColDef<MemberSelfReceiptItem>[] = useMemo(
    () => [
      {
        field: "receiptNumber",
        headerName: "Receipt #",
        flex: 1.05,
        minWidth: 145,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <div className="h-full flex items-center leading-normal">
            <span className="font-mono font-semibold text-xs text-indigo-700 dark:text-indigo-200">
              {params.row.receiptNumber ||
                params.row._id?.slice(-8).toUpperCase()}
            </span>
          </div>
        ),
      },
      {
        field: "paymentDate",
        headerName: "Payment Date",
        flex: 1.05,
        minWidth: 145,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <div className="h-full flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 leading-normal">
            <LuCalendar className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-300 shrink-0" />
            <span>{formatDate(params.row.paymentDate)}</span>
          </div>
        ),
      },
      {
        field: "amountPaid",
        headerName: "Amount Paid",
        flex: 0.9,
        minWidth: 120,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <div className="h-full flex items-center leading-normal">
            <span className="font-bold font-mono text-xs text-emerald-600 dark:text-emerald-300">
              ₹{(params.row.amountPaid ?? 0).toLocaleString("en-IN")}
            </span>
          </div>
        ),
      },
      {
        field: "paymentMethod",
        headerName: "Payment Method",
        flex: 0.95,
        minWidth: 135,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <div className="h-full flex items-center leading-normal">
            <span className="inline-flex items-center h-6 px-2.5 rounded-lg text-[11px] font-mono uppercase font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/60">
              {(params.row.paymentMethod || "CASH").replace(/_/g, " ")}
            </span>
          </div>
        ),
      },
      {
        field: "transactionReference",
        headerName: "Reference / Note",
        flex: 1.2,
        minWidth: 155,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <div className="h-full flex items-center leading-normal min-w-0">
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {params.row.transactionReference ||
                params.row.notes ||
                "Official Receipt"}
            </span>
          </div>
        ),
      },
      {
        field: "actions",
        headerName: "Action",
        width: 115,
        sortable: false,
        filterable: false,
        headerAlign: "left",
        align: "left",
        renderCell: (params) => (
          <div className="flex items-center h-full leading-normal">
            <Tooltip title="View & Print Official Invoice">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenInvoice(params.row);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 hover:bg-indigo-100/80 dark:hover:bg-indigo-500/30 border border-indigo-200/80 dark:border-indigo-400/35 transition-all cursor-pointer shadow-2xs"
                aria-label="Print Invoice"
              >
                <LuPrinter className="w-3.5 h-3.5" />
                <span>Invoice</span>
              </button>
            </Tooltip>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, membershipPlan, assignment, payments, summary],
  );

  return (
    <div className="flex flex-col gap-6 w-full pb-10">
      {/* Page Header */}
      <PageHeader
        title="My Membership & Payments"
        description="Review your active gym membership subscription, included plan features, and payment receipts."
      />

      {/* Active Membership Overview Card */}
      <Container
        variant="secondary"
        className="w-full! max-w-none! mx-0! p-5! sm:p-6! rounded-3xl! flex flex-col gap-5"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 dark:bg-indigo-500/25 border border-indigo-400/35 text-indigo-700 dark:text-indigo-200 flex items-center justify-center shadow-xs shrink-0">
              <LuShieldCheck className="w-6 h-6" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border border-emerald-500/25">
                  {assignment?.status || "ACTIVE"}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35">
                  {planCode}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 mt-1.5 truncate">
                {membershipPlan?.planName ||
                  membershipPlan?.name ||
                  "Standard Gym Membership"}
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                <LuCalendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  Valid from{" "}
                  <strong className="font-semibold text-slate-700 dark:text-slate-200">
                    {formatDate(assignment?.startDate)}
                  </strong>{" "}
                  through{" "}
                  <strong className="font-semibold text-slate-700 dark:text-slate-200">
                    {formatDate(assignment?.endDate)}
                  </strong>
                </span>
              </p>
            </div>
          </div>

          {/* Subscription Validity Tile */}
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 w-full md:w-auto shrink-0">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                isRenewalSoon
                  ? "bg-amber-50 dark:bg-amber-500/15 border-amber-200/80 dark:border-amber-500/25 text-amber-600 dark:text-amber-300"
                  : "bg-indigo-500/20 dark:bg-indigo-500/25 border-indigo-400/35 text-indigo-700 dark:text-indigo-200"
              }`}
            >
              {isRenewalSoon ? (
                <LuCircleAlert className="w-5 h-5" />
              ) : (
                <LuClock className="w-5 h-5" />
              )}
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                {isRenewalSoon ? "Renewal Due Soon" : "Subscription Remaining"}
              </p>
              <p className="text-base font-bold text-slate-900 dark:text-slate-50 tabular-nums mt-0.5">
                {daysRemaining} {daysRemaining === 1 ? "Day" : "Days"} Left
              </p>
            </div>
          </div>
        </div>

        {/* Plan Features & Privileges (matches Admin MembershipPlanDetails) */}
        <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800 flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/20 dark:bg-indigo-500/25 border border-indigo-400/35 text-indigo-700 dark:text-indigo-200 flex items-center justify-center shrink-0">
                <LuCrown className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Plan Features &amp; Privileges
              </h3>
            </div>
            {planFeatures.length > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35">
                {planFeatures.length}{" "}
                {planFeatures.length === 1 ? "Feature" : "Features"}
              </span>
            )}
          </div>

          {planFeatures.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {planFeatures.map((feature, idx) => (
                <div
                  key={`member-plan-feature-${idx}`}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <LuCheck size={15} className="stroke-[2.5]" />
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
                    {feature}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-white/50 dark:bg-slate-900/30 border border-slate-200/70 dark:border-slate-800 flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
              <LuTag className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                {membershipPlan?.description ||
                  "Standard gym floor and equipment access included with this plan."}
              </span>
            </div>
          )}
        </div>
      </Container>

      {/* Financial Status KPI Grid (matches Dashboard KPI design) */}
      <KPIGrid columns={3}>
        <KPICard
          title="Total Amount Paid"
          value={`₹${summary.totalPaid.toLocaleString("en-IN")}`}
          icon={LuIndianRupee}
          color="emerald"
        />
        <KPICard
          title="Outstanding Balance"
          value={`₹${summary.totalDue.toLocaleString("en-IN")}`}
          icon={LuCreditCard}
          color="amber"
        />
        <KPICard
          title="Payment Status"
          value={summary.status}
          icon={LuReceipt}
          color="indigo"
        />
      </KPIGrid>

      {/* Receipts Section */}
      <div className="flex flex-col gap-4 w-full">
        <div className="flex items-center justify-between px-1">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Payment Receipts &amp; Invoices
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Official payment history and printable invoices for your membership
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35">
            {receipts.length} {receipts.length === 1 ? "Receipt" : "Receipts"}
          </span>
        </div>

        {paymentsLoading || detailsLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 rounded-full border-3 border-indigo-600 border-t-transparent animate-spin" />
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              Loading payment receipts...
            </span>
          </div>
        ) : receipts.length === 0 ? (
          <Container
            variant="secondary"
            className="w-full! max-w-none! mx-0! p-12! text-center rounded-3xl! border-dashed border-2 border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-3"
          >
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 border border-indigo-400/35 flex items-center justify-center">
              <LuReceipt className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              No Payment Receipts Found
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Your payment receipts will appear here once membership fees are
              recorded.
            </p>
          </Container>
        ) : (
          <div className="relative z-0 w-full">
            <Container
              variant="secondary"
              className="w-full! max-w-none! mx-0! p-0! overflow-hidden rounded-3xl! flex-col shadow-xs"
            >
              <DataTable
                rows={receipts}
                columns={columns}
                getRowId={(row) => row._id || row.receiptNumber}
                pageSize={10}
                height={450}
                className="border-none! rounded-none! shadow-none! bg-transparent!"
              />
            </Container>
          </div>
        )}
      </div>

      {/* Invoice Print Preview Modal (same as Admin Membership Paylist) */}
      <MemberInvoiceModal
        open={invoiceModalOpen}
        receipt={selectedReceipt}
        onClose={handleCloseInvoice}
      />
    </div>
  );
};

export default MemberMembershipView;
