import { Modal } from "@mui/material";
import { motion } from "motion/react";
import {
  FiCheckCircle,
  FiClock,
  FiRefreshCw,
  FiServer,
} from "react-icons/fi";
import Button from "@/shared/components/ui/buttons/Button";

export type ServerWakeStatus = "waking" | "online" | "error";

export interface ServerWakeModalProps {
  open: boolean;
  status: ServerWakeStatus;
  onClose: () => void;
  onRetry?: () => void;
}

const ServerWakeModal = ({
  open,
  status,
  onClose,
  onRetry,
}: ServerWakeModalProps) => {
  const isWaking = status === "waking";
  const isOnline = status === "online";

  return (
    <Modal
      open={Boolean(open)}
      onClose={onClose}
      slotProps={{
        backdrop: {
          sx: {
            backdropFilter: "blur(6px)",
            backgroundColor: "rgba(15, 23, 42, 0.55)",
          },
        },
      }}
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-142 outline-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-2xl shadow-slate-900/15 dark:shadow-black/60 text-slate-800 dark:text-slate-100 transition-colors duration-200"
        >
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center gap-3.5 mb-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-xs shrink-0 transition-colors duration-300 ${
                  isOnline
                    ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-800/60"
                    : isWaking
                      ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border-indigo-200/70 dark:border-indigo-800/60"
                      : "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200/70 dark:border-amber-800/60"
                }`}
              >
                {isOnline ? (
                  <FiCheckCircle className="w-6 h-6" />
                ) : (
                  <FiServer className="w-6 h-6" />
                )}
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  Server Wake-Up Notice
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="relative flex h-2 w-2">
                    {isWaking && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                    )}
                    <span
                      className={`relative inline-flex rounded-full h-2 w-2 ${
                        isOnline
                          ? "bg-emerald-500"
                          : isWaking
                            ? "bg-indigo-500"
                            : "bg-amber-500"
                      }`}
                    />
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {isOnline
                      ? "Backend server is awake & online"
                      : isWaking
                        ? "Waking up backend server..."
                        : "Server is still starting up"}
                  </span>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-3.5 mb-6">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Our backend service automatically enters sleep mode during
                periods of inactivity. Please allow{" "}
                <span className="font-semibold text-slate-800 dark:text-white">
                  1–2 minutes
                </span>{" "}
                for it to spin back up before signing in.
              </p>

              {/* Status Banner */}
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 px-3.5 py-3">
                {isWaking ? (
                  <div className="w-4 h-4 rounded-full border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent animate-spin shrink-0" />
                ) : isOnline ? (
                  <FiCheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <FiClock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                )}
                <span className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                  {isOnline
                    ? "Connection established. You are ready to sign in."
                    : isWaking
                      ? "Wake-up signal sent automatically. You can click OK and wait a moment."
                      : "Initial ping didn't complete yet. Wait a moment or retry."}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5">
              {status === "error" && onRetry && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={onRetry}
                  className="gap-1.5"
                >
                  <FiRefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </Button>
              )}
              <Button
                type="button"
                variant="black"
                size="md"
                onClick={onClose}
                className="min-w-24"
              >
                OK
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </Modal>
  );
};

export default ServerWakeModal;
