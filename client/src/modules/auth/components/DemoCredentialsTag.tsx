import React, { useState } from "react";
import {
  FiCheck,
  FiCopy,
  FiKey,
  FiShield,
  FiUser,
  FiAward,
} from "react-icons/fi";
import Button from "@/shared/components/ui/buttons/Button";

export type DemoRole = "admin" | "trainer" | "member";

export interface DemoCredential {
  role: DemoRole;
  label: string;
  username: string;
  password: string;
}

interface DemoCredentialsTagProps {
  credentials: DemoCredential[];
  onAutoFill: (username: string, password: string) => void;
}

const ROLE_STYLES: Record<
  DemoRole,
  { badge: string; icon: React.ReactNode }
> = {
  admin: {
    badge:
      "bg-indigo-500/15 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300",
    icon: <FiShield size={14} />,
  },
  trainer: {
    badge:
      "bg-amber-500/15 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300",
    icon: <FiAward size={14} />,
  },
  member: {
    badge:
      "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300",
    icon: <FiUser size={14} />,
  },
};

export const DemoCredentialsTag: React.FC<DemoCredentialsTagProps> = ({
  credentials,
  onAutoFill,
}) => {
  const [selectedRole, setSelectedRole] = useState<DemoRole>(
    credentials[0]?.role ?? "admin",
  );
  const [filled, setFilled] = useState(false);
  const [copiedField, setCopiedField] = useState<"user" | "pass" | null>(null);

  if (credentials.length === 0) return null;

  const activeCred =
    credentials.find((c) => c.role === selectedRole) ?? credentials[0];
  const roleStyle = ROLE_STYLES[activeCred.role];

  const handleAutoFill = () => {
    onAutoFill(activeCred.username, activeCred.password);
    setFilled(true);
    setTimeout(() => setFilled(false), 1800);
  };

  const handleCopy = async (value: string, field: "user" | "pass") => {
    await navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  return (
    <div className="fixed top-0 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-52 z-30 flex flex-col items-center animate-hanging-card pointer-events-auto">
      {/* Hanging Thread */}
      <div className="w-px h-6 sm:h-8 bg-linear-to-b from-slate-500 via-slate-700 to-slate-900 dark:from-slate-600 dark:via-slate-400 dark:to-slate-200" />

      {/* Pin / Eyelet Ring */}
      <div className="w-2.5 h-2.5 -mt-1 rounded-full border-2 border-slate-900 dark:border-slate-200 bg-white dark:bg-slate-900 z-10 shadow-2xs" />

      {/* Hanging Card */}
      <div className="-mt-1.5 w-64 sm:w-68 rounded-2xl bg-linear-to-br from-white via-slate-50 to-indigo-50 border border-slate-200 shadow-xl shadow-slate-900/10 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 dark:border-slate-800 dark:shadow-2xl dark:shadow-black/50 p-3.5 space-y-2.5 transition-all duration-300">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${roleStyle.badge}`}
            >
              {roleStyle.icon}
            </div>
            <span className="text-xs font-semibold text-slate-800 dark:text-white truncate">
              {activeCred.label}
            </span>
          </div>
        </div>

        {/* Role Switcher when multiple credentials exist */}
        {credentials.length > 1 && (
          <div
            className={`grid gap-1 p-0.5 rounded-xl bg-white/50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 ${
              credentials.length === 2 ? "grid-cols-2" : "grid-cols-3"
            }`}
          >
            {credentials.map((cred) => {
              const active = cred.role === activeCred.role;
              return (
                <button
                  key={cred.role}
                  type="button"
                  onClick={() => {
                    setSelectedRole(cred.role);
                    setFilled(false);
                  }}
                  className={`py-1 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer capitalize ${
                    active
                      ? "bg-slate-200/90 text-slate-800 dark:bg-slate-700 dark:text-slate-100 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {cred.role}
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 px-2.5 py-1.5">
            <div className="min-w-0">
              <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400">
                Username
              </span>
              <span className="block font-mono text-[11px] text-slate-800 dark:text-slate-100 truncate">
                {activeCred.username}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(activeCred.username, "user")}
              title="Copy username"
              className="p-1 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-900/5 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white cursor-pointer shrink-0 transition-colors"
            >
              {copiedField === "user" ? (
                <FiCheck
                  size={12}
                  className="text-emerald-600 dark:text-emerald-400"
                />
              ) : (
                <FiCopy size={12} />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 px-2.5 py-1.5">
            <div className="min-w-0">
              <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400">
                Password
              </span>
              <span className="block font-mono text-[11px] text-slate-800 dark:text-slate-100 truncate">
                {activeCred.password}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(activeCred.password, "pass")}
              title="Copy password"
              className="p-1 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-900/5 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white cursor-pointer shrink-0 transition-colors"
            >
              {copiedField === "pass" ? (
                <FiCheck
                  size={12}
                  className="text-emerald-600 dark:text-emerald-400"
                />
              ) : (
                <FiCopy size={12} />
              )}
            </button>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="xs"
          onClick={handleAutoFill}
          className="w-full! rounded-full! py-1.5! gap-1.5 bg-slate-800! hover:bg-slate-900! text-white! border-slate-700! dark:bg-slate-200! dark:hover:bg-slate-300! dark:text-slate-900! dark:border-slate-300!"
        >
          {filled ? <FiCheck size={13} /> : <FiKey size={13} />}
          <span>{filled ? "Filled" : "Auto-fill"}</span>
        </Button>
      </div>
    </div>
  );
};
