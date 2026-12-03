import { useState } from "react";
import { Modal } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import {
  LuReceipt,
  LuClock,
  LuLoader,
  LuCalendar,
  LuPrinter,
} from "react-icons/lu";

import Chip from "@/shared/components/ui/chip/Chip";
import Tooltip from "@/shared/components/ui/tooltip/Tooltip";
import { formatDate } from "@/shared/utils/formatDate";
import { getDeterministicGradient } from "@/shared/utils/gradient-colors";

import { getMemberReceiptsByUserId } from "../api/member-payment.api";
import { memberKeys } from "../member.keys";
import MemberInvoiceModal from "./MemberInvoiceModal";
import type {
  MemberPaymentItem,
  MemberPaymentReceipt,
} from "../types/member-payment.types";

export interface MemberPaymentReceiptsModalProps {
  open: boolean;
  payment: MemberPaymentItem | null;
  onClose: () => void;
  onPayAgain?: (payment: MemberPaymentItem) => void;
}

export const MemberPaymentReceiptsModal = ({
  open,
  payment,
  onClose,
}: MemberPaymentReceiptsModalProps) => {
  const userId = payment?.userId;
  const [selectedReceiptForInvoice, setSelectedReceiptForInvoice] =
    useState<MemberPaymentReceipt | null>(null);

  const {
    data: response,
    isLoading,
    isError,
  } = useQuery({
    queryKey: memberKeys.receiptsByUser(userId || ""),
    queryFn: () => getMemberReceiptsByUserId(userId!),
    enabled: Boolean(open && userId),
  });

  if (!payment) return null;

  const receipts: MemberPaymentReceipt[] = response?.data || [];
  const initial = payment.fullName
    ? payment.fullName.charAt(0).toUpperCase()
    : "M";
  const totalPaid = receipts.reduce(
    (sum, r) => sum + (Number(r.amountPaid) || 0),
    0,
  );

  return (
    <>
      <Modal
        open={Boolean(open)}
        onClose={onClose}
        slotProps={{
          backdrop: {
            sx: {
              backdropFilter: "blur(6px)",
              backgroundColor: "rgba(15, 23, 42, 0.45)",
            },
          },
        }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-[634px] max-h-[85vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xl outline-none text-slate-800 dark:text-slate-100 transition-colors duration-200 overflow-hidden">
          {/* Header */}
          <div className="flex items-center p-5 sm:p-6 pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/40 shadow-xs shrink-0">
                <LuReceipt className="w-5 h-5" />
              </div>

              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                  Payment History & Receipts
                </h3>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {payment.fullName} • {payment.userId}
                </p>
              </div>
            </div>
          </div>

          {/* Member & Total Collected Summary Bar */}
          <div className="flex items-center justify-between p-4 px-6 bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 shrink-0 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 min-w-[32px] max-w-[32px] h-[32px] min-h-[32px] max-h-[32px] rounded-lg overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 shadow-2xs relative flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                {payment.profileImage ? (
                  <img
                    src={payment.profileImage}
                    alt={payment.fullName}
                    width={32}
                    height={32}
                    className="w-full h-full object-cover block"
                    onError={(e) => {
                      (e.currentTarget as HTMLElement).style.display = "none";
                    }}
                  />
                ) : null}
                <div
                  className={`w-full h-full ${getDeterministicGradient(
                    payment.userId || payment._id,
                  )} flex items-center justify-center text-white font-bold text-xs ${
                    payment.profileImage ? "absolute inset-0 -z-10" : ""
                  }`}
                >
                  {initial}
                </div>
              </div>
              <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                {payment.fullName}
              </span>
            </div>

            <div className="text-right shrink-0">
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                TOTAL COLLECTED
              </span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                ₹{totalPaid.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Scrollable Receipts List */}
          <div className="p-5 sm:p-6 space-y-3.5 overflow-y-auto flex-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {isLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
                <LuLoader className="w-6 h-6 animate-spin text-indigo-500" />
                <span>Loading payment history...</span>
              </div>
            ) : isError ? (
              <div className="py-8 text-center text-rose-500 text-xs">
                Failed to load receipts. Please try again.
              </div>
            ) : receipts.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center gap-2 text-slate-400 dark:text-slate-500">
                <LuReceipt className="w-10 h-10 stroke-1" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  No Payment Receipts Found
                </p>
                <p className="text-xs text-slate-400 max-w-xs">
                  No payment receipts have been recorded for this member yet.
                </p>
              </div>
            ) : (
              receipts.map((rcpt) => {
                const amount = Number(rcpt.amountPaid) || 0;
                const method = (rcpt.paymentMethod || "OTHER").toUpperCase();

                return (
                  <div
                    key={rcpt._id || rcpt.receiptNumber}
                    className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-2.5 shadow-xs"
                  >
                    {/* Top row: Receipt #, Date & Amount */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono font-bold text-xs sm:text-sm text-slate-900 dark:text-white block">
                          {rcpt.receiptNumber}
                        </span>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <LuClock className="w-3 h-3" />
                          {formatDate(rcpt.paymentDate)}
                        </span>
                      </div>

                      <div className="text-right flex flex-col items-end gap-1">
                        <span className="font-mono font-bold text-sm sm:text-base text-emerald-600 dark:text-emerald-400 block">
                          ₹{amount.toLocaleString("en-IN")}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Chip variant="active" size="xs" label={method} />
                          <Tooltip title="View & Print Official Invoice">
                            <button
                              type="button"
                              onClick={() => setSelectedReceiptForInvoice(rcpt)}
                              className="p-1 rounded-md text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 transition-colors cursor-pointer shadow-2xs"
                              aria-label="Print Invoice"
                            >
                              <LuPrinter className="w-3.5 h-3.5" />
                            </button>
                          </Tooltip>
                        </div>
                      </div>
                    </div>

                    {/* Details row: Plan & Transaction Ref */}
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <LuCalendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Plan:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                          {rcpt.planName ||
                            payment.membershipPlan?.planName ||
                            "Membership"}
                        </span>
                      </div>

                      {rcpt.referenceNumber && (
                        <div className="font-mono text-[11px] text-slate-400 shrink-0">
                          Ref: {rcpt.referenceNumber}
                        </div>
                      )}
                    </div>

                    {/* Remarks if available */}
                    {rcpt.remarks && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-800/40 p-2 rounded-lg">
                        &ldquo;{rcpt.remarks}&rdquo;
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Modal>

      {/* Official Invoice Modal */}
      <MemberInvoiceModal
        open={Boolean(selectedReceiptForInvoice)}
        receipt={selectedReceiptForInvoice}
        onClose={() => setSelectedReceiptForInvoice(null)}
      />
    </>
  );
};

export default MemberPaymentReceiptsModal;
