import { useNavigate } from "react-router-dom";
import {
  LuUsers,
  LuClock,
  LuMail,
  LuPhone,
  LuAward,
  LuBriefcase,
  LuShieldCheck,
  LuCheck,
} from "react-icons/lu";

import PageHeader from "@/shared/components/ui/page/PageHeader";
import Container from "@/shared/components/ui/containers/Container";
import Button from "@/shared/components/ui/buttons/Button";
import { getInitials } from "@/shared/hooks/getInitials";

import { useMemberSelfTrainer } from "../hooks/use-member-self-trainer";

export const MemberTrainerProfileView = () => {
  const navigate = useNavigate();
  const {
    data: response,
    isLoading,
    isError,
    error,
    refetch,
  } = useMemberSelfTrainer();

  const trainer = response?.data;

  return (
    <div className="flex flex-col gap-6 w-full pb-10">
      {/* Page Header */}
      <PageHeader
        title="My Assigned Coach"
        description="View your personal trainer's credentials, coaching specializations, floor schedule, and contact details."
      />

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 rounded-full border-3 border-indigo-600 border-t-transparent animate-spin" />
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            Loading coach profile...
          </span>
        </div>
      ) : isError ? (
        <Container
          variant="secondary"
          className="w-full! max-w-none! mx-0! p-8! text-center rounded-3xl! border-rose-200 dark:border-rose-900/50"
        >
          <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
            {error instanceof Error
              ? error.message
              : "Failed to load trainer profile."}
          </p>
          <Button
            onClick={() => refetch()}
            variant="secondary"
            size="sm"
            className="mt-4 rounded-xl!"
          >
            Try Again
          </Button>
        </Container>
      ) : !trainer ? (
        /* Empty State: No Personal Trainer Assigned */
        <Container
          variant="secondary"
          className="w-full! max-w-none! mx-0! p-12! text-center rounded-3xl! border-dashed border-2 border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-4"
        >
          <div className="w-16 h-16 rounded-3xl bg-indigo-500/20 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 border border-indigo-400/35 flex items-center justify-center shadow-xs">
            <LuUsers className="w-7 h-7" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              No Personal Coach Assigned Yet
            </h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-1">
              You currently do not have a dedicated personal trainer linked to
              your account. Please contact the gym front desk to assign a coach.
            </p>
          </div>
          <Button
            onClick={() => navigate("/dashboard")}
            variant="primary"
            size="sm"
            className="rounded-2xl! font-semibold! mt-2"
          >
            Return to Dashboard
          </Button>
        </Container>
      ) : (
        /* Detailed Trainer Profile (mirrors Admin TrainerDetails layout) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-stretch">
          {/* Left Column: Coach Identity & Contact Card (5 cols) */}
          <Container
            variant="secondary"
            className="lg:col-span-5 w-full! max-w-none! mx-0! flex flex-col p-0! overflow-hidden rounded-3xl! shadow-xs"
          >
            {/* Top Subtle Header Strip (matches Admin TrainerDetails) */}
            <div className="bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 h-24 relative overflow-hidden flex items-start justify-between p-5 px-6">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-size-[14px_24px] pointer-events-none" />
              <span />
              <span className="z-10 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border backdrop-blur-md uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Assigned Coach
              </span>
            </div>

            {/* Avatar Overlap */}
            <div className="relative px-6 -mt-11 flex items-end justify-between">
              <div className="relative shrink-0">
                <div className="w-22 h-22 rounded-3xl border-4 border-white dark:border-slate-900 ring-1 ring-indigo-400/35 bg-indigo-500/20 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 flex items-center justify-center shadow-md overflow-hidden select-none">
                  {trainer.profileImage ? (
                    <img
                      src={trainer.profileImage}
                      alt={trainer.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-extrabold text-2xl tracking-wider">
                      {getInitials(trainer.fullName)}
                    </span>
                  )}
                </div>
                <span
                  title="Verified Coach"
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 flex items-center justify-center text-white shadow-xs"
                >
                  <LuCheck className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35">
                {trainer.userId}
              </span>
            </div>

            {/* Identity & Contact Details */}
            <div className="flex flex-col gap-5 p-6 pt-4 flex-1 justify-between">
              <div>
                <h2 className="font-bold text-xl text-slate-900 dark:text-slate-100 leading-tight">
                  {trainer.fullName}
                </h2>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-200 mt-1">
                  {trainer.qualification}
                </p>
              </div>

              {/* Contact List (matches Admin TrainerDetails icon boxes) */}
              <div className="flex flex-col gap-3 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/20 dark:bg-indigo-500/25 border border-indigo-400/35 text-indigo-700 dark:text-indigo-200 flex items-center justify-center shrink-0">
                    <LuMail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                      Email Address
                    </p>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 truncate select-all">
                      {trainer.email || "---"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/20 dark:bg-indigo-500/25 border border-indigo-400/35 text-indigo-700 dark:text-indigo-200 flex items-center justify-center shrink-0">
                    <LuPhone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                      Phone Number
                    </p>
                    <p className="font-semibold font-mono text-slate-800 dark:text-slate-200 select-all">
                      {trainer.phone || "On File"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <Button
                  onClick={() => {
                    if (trainer.email) {
                      window.location.href = `mailto:${trainer.email}`;
                    }
                  }}
                  variant="primary-light"
                  size="sm"
                  className="flex-1! rounded-2xl! font-semibold!"
                >
                  <LuMail className="w-4 h-4 mr-1.5" />
                  Email Coach
                </Button>

                {trainer.phone && (
                  <Button
                    onClick={() => {
                      window.location.href = `tel:${trainer.phone}`;
                    }}
                    variant="secondary"
                    size="sm"
                    className="flex-1! rounded-2xl! font-semibold!"
                  >
                    <LuPhone className="w-4 h-4 mr-1.5" />
                    Call Coach
                  </Button>
                )}
              </div>
            </div>
          </Container>

          {/* Right Column: Schedule, Credentials & Specializations (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Coaching Credentials & Floor Hours */}
            <Container
              variant="secondary"
              className="w-full! max-w-none! mx-0! p-6! rounded-3xl! flex flex-col gap-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    Schedule &amp; Credentials
                  </h3>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">
                    Coaching availability and professional background
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/20 dark:bg-indigo-500/25 border border-indigo-400/35 text-indigo-700 dark:text-indigo-200 flex items-center justify-center shrink-0">
                    <LuClock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                      Floor Hours
                    </p>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap mt-0.5">
                      {trainer.shiftTime?.start || "--:--"} –{" "}
                      {trainer.shiftTime?.end || "--:--"}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/25 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <LuBriefcase className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                      Experience
                    </p>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap mt-0.5">
                      {trainer.experienceYears}{" "}
                      {trainer.experienceYears === 1 ? "Year" : "Years"}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-500/15 border border-violet-200/80 dark:border-violet-500/25 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
                    <LuShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                      Qualification
                    </p>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate mt-0.5">
                      {trainer.qualification || "Certified"}
                    </p>
                  </div>
                </div>
              </div>
            </Container>

            {/* Coaching Specializations */}
            <Container
              variant="secondary"
              className="w-full! max-w-none! mx-0! p-6! rounded-3xl! flex flex-col gap-4 flex-1 justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/20 dark:bg-indigo-500/25 border border-indigo-400/35 text-indigo-700 dark:text-indigo-200 flex items-center justify-center shrink-0">
                      <LuAward className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                        Coaching Specializations
                      </h3>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500">
                        Certified focus areas and training disciplines
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 mt-4">
                  {trainer.specialization && trainer.specialization.length > 0 ? (
                    trainer.specialization.map((spec, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
                        {spec}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      General Fitness &amp; Strength Conditioning
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Need to adjust your training plan?</span>
                <button
                  type="button"
                  onClick={() => navigate("/member/my-plans")}
                  className="font-semibold text-indigo-600 dark:text-indigo-200 hover:underline cursor-pointer"
                >
                  View My Fitness Plans
                </button>
              </div>
            </Container>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberTrainerProfileView;
