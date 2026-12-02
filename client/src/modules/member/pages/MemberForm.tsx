import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  LuArrowLeft,
  LuCalendar,
  LuChevronLeft,
  LuChevronRight,
  LuContact,
  LuCrown,
  LuDumbbell,
  LuInfo,
  LuMail,
  LuMapPin,
  LuPhone,
  LuSave,
  LuShieldAlert,
  LuUser,
  LuUserCheck,
  LuUtensils,
} from "react-icons/lu";

import Input from "@/shared/components/ui/forms/Input";
import Button from "@/shared/components/ui/buttons/Button";
import PageHeader from "@/shared/components/ui/page/PageHeader";
import Container from "@/shared/components/ui/containers/Container";
import SelectDropdown, {
  type SelectOption,
} from "@/shared/components/ui/dropdown/SelectDropdown";
import { useToast } from "@/shared/components/ui/toast";
import type { UserGender } from "@/shared/types/User.types";
import ProfilePhotoUploader from "@/shared/components/ui/upload/ProfilePhotoUploader";

import { useMember } from "../hooks/use-member";
import { useMemberForm } from "../hooks/use-member-form";
import {
  initialMemberState,
  getTodayFormattedDate,
  type MemberFormState,
} from "../state/initial-member.state";
import {
  normalizeStoredMobile,
  sanitizePhoneInput,
  validateMemberForm,
  validateMemberTab,
  type MemberFieldKey,
  type MemberFormErrors,
  type MemberFormTab,
} from "../validation/member.validation";

interface MemberFormInnerProps {
  initialData: MemberFormState;
  isEditMode: boolean;
  memberId?: string;
  onSubmittingChange?: (submitting: boolean) => void;
}

const GENDER_OPTIONS: SelectOption[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const MemberFormInner = ({
  initialData,
  isEditMode,
  memberId,
  onSubmittingChange,
}: MemberFormInnerProps) => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<MemberFormTab>("personal");
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<MemberFormErrors>({});

  const {
    formData,
    isSubmitting,
    membershipPlans,
    membershipPlanOptions,
    trainerOptions,
    dietPlanOptions,
    workoutPlanOptions,
    handleInputChange,
    handleSelectChange,
    handleEmergencyContactChange,
    handleSubmitMember,
  } = useMemberForm(initialData);

  useEffect(() => {
    onSubmittingChange?.(isSubmitting);
  }, [isSubmitting, onSubmittingChange]);

  const clearFieldError = (...fields: MemberFieldKey[]) => {
    setErrors((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const field of fields) {
        if (next[field]) {
          delete next[field];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  };

  const getInputErrorClass = (field: MemberFieldKey) =>
    errors[field]
      ? "border-rose-400/80! dark:border-rose-500/60! focus:border-rose-500! focus:ring-rose-500/20!"
      : "";

  const renderFieldError = (field: MemberFieldKey) =>
    errors[field] ? (
      <p className="text-xs font-medium text-rose-500 dark:text-rose-400 mt-1">
        {errors[field]}
      </p>
    ) : null;

  const handlePhoneInput = (
    rawValue: string,
    field: "phone" | "emergencyPhone",
    applyChange: (sanitized: string) => void,
  ) => {
    const hasLetters = /[a-zA-Z]/.test(rawValue);
    const digitsOnly = rawValue.replace(/\D/g, "");
    const sanitized = sanitizePhoneInput(rawValue);
    applyChange(sanitized);

    if (hasLetters) {
      setErrors((prev) => ({
        ...prev,
        [field]: "Mobile number cannot contain letters.",
      }));
    } else if (digitsOnly.length > 10) {
      setErrors((prev) => ({
        ...prev,
        [field]: "Mobile number cannot exceed 10 digits.",
      }));
    } else {
      clearFieldError(field);
    }
  };

  const selectedPlan = useMemo(() => {
    return membershipPlans.find(
      (p) => p.membershipPlanId === formData.membershipPlanId,
    );
  }, [membershipPlans, formData.membershipPlanId]);

  const handleNextTab = (nextTab: MemberFormTab) => {
    const tabErrors = validateMemberTab(activeTab, formData);
    if (Object.keys(tabErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...tabErrors }));
      addToast({
        type: "error",
        message: "Please fix the highlighted fields before continuing.",
      });
      return;
    }
    setActiveTab(nextTab);
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { errors: allErrors, firstInvalidTab } =
      validateMemberForm(formData);
    if (firstInvalidTab) {
      setErrors(allErrors);
      setActiveTab(firstInvalidTab);
      addToast({
        type: "error",
        message: "Please fix the highlighted validation errors.",
      });
      return;
    }
    handleSubmitMember(e, isEditMode, memberId, pendingPhotoFile, () =>
      setPendingPhotoFile(null),
    );
  };

  const tabFieldMap: Record<MemberFormTab, MemberFieldKey[]> = {
    personal: ["fullName", "email", "phone", "dob", "address"],
    plans: ["startDate", "endDate"],
    emergency: ["emergencyName", "emergencyPhone", "emergencyRelation"],
  };

  const tabs: {
    id: MemberFormTab;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    step: number;
  }[] = [
    { id: "personal", label: "Personal Details", icon: LuUser, step: 1 },
    {
      id: "plans",
      label: "Membership & Plans",
      icon: LuCrown,
      step: 2,
    },
    {
      id: "emergency",
      label: "Emergency & Status",
      icon: LuShieldAlert,
      step: 3,
    },
  ];

  return (
    <form
      noValidate
      onSubmit={handleFormSubmit}
      className="flex flex-col gap-6"
    >
      <Container
        variant="secondary"
        className="w-full! rounded-3xl! p-6 sm:p-8 md:p-10 flex flex-col gap-8 shadow-xl relative overflow-hidden"
      >
        <fieldset disabled={isSubmitting} className="contents">
          {/* Tab Header Selector matching TrainerForm design */}
          <div className="flex flex-col gap-3">
            <Container
              variant="secondary"
              className="w-full! max-w-full! mx-0! p-1.5! shadow-xs flex flex-wrap sm:flex-nowrap gap-1.5 rounded-2xl! select-none"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                const hasTabError = tabFieldMap[tab.id].some((field) =>
                  Boolean(errors[field]),
                );
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`group flex-1 min-w-40 py-2 px-3.5 text-xs sm:text-[13px] font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer border ${
                      isActive
                        ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border-indigo-200 dark:border-indigo-400/35 shadow-xs"
                        : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <span
                      className={`p-1 rounded-lg transition-colors ${
                        isActive
                          ? "bg-indigo-500/15 dark:bg-indigo-500/25 text-indigo-600 dark:text-indigo-200"
                          : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                      }`}
                    >
                      <Icon size={15} />
                    </span>
                    <span className="truncate">
                      {tab.step}. {tab.label}
                    </span>
                    {hasTabError && (
                      <span
                        className="w-2 h-2 rounded-full bg-rose-500 shrink-0"
                        title="Has validation errors"
                      />
                    )}
                  </button>
                );
              })}
            </Container>

            {/* Step Progress Line */}
            <div className="w-full bg-slate-200/60 dark:bg-white/10 h-1 rounded-full overflow-hidden">
              <div
                className="bg-indigo-500 dark:bg-indigo-400 h-full transition-all duration-300 ease-out"
                style={{
                  width:
                    activeTab === "personal"
                      ? "33.3%"
                      : activeTab === "plans"
                        ? "66.6%"
                        : "100%",
                }}
              />
            </div>
          </div>

          {/* Animated Tab Content Container */}
          <AnimatePresence mode="wait">
            {/* TAB 1: Personal Details */}
            {activeTab === "personal" && (
              <motion.div
                key="personal-tab"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-6"
              >
                <div className="flex items-center gap-2.5 pb-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50/90 dark:bg-indigo-500/25 border border-indigo-200/80 dark:border-indigo-400/35 text-indigo-600 dark:text-indigo-200 flex items-center justify-center shrink-0">
                    <LuUser className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                    Personal Information
                  </h3>
                </div>

                <ProfilePhotoUploader
                  deferUpload={true}
                  disabled={isSubmitting}
                  value={formData.profileImage}
                  onChange={(url) => handleSelectChange("profileImage", url)}
                  onFileSelect={setPendingPhotoFile}
                  name={formData.fullName}
                  label="Profile Photo"
                  description="Select a photo for this member (JPG, PNG, or WebP up to 5MB)."
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuUser
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Full Name *
                    </span>
                    <Input
                      name="fullName"
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => {
                        handleInputChange(e);
                        clearFieldError("fullName");
                      }}
                      placeholder="e.g. Rahul Sharma"
                      maxLength={100}
                      className={getInputErrorClass("fullName")}
                      required
                    />
                    {renderFieldError("fullName")}
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuMail
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Email Address *
                    </span>
                    <Input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => {
                        handleInputChange(e);
                        clearFieldError("email");
                      }}
                      placeholder="e.g. rahul.sharma@example.com"
                      className={getInputErrorClass("email")}
                      required
                    />
                    {renderFieldError("email")}
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuPhone
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Phone Number
                    </span>
                    <Input
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={formData.phone}
                      onChange={(e) =>
                        handlePhoneInput(e.target.value, "phone", (val) =>
                          handleSelectChange("phone", val),
                        )
                      }
                      placeholder="e.g. 9876543210"
                      className={getInputErrorClass("phone")}
                    />
                    {renderFieldError("phone")}
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                      Gender
                    </span>
                    <SelectDropdown
                      options={GENDER_OPTIONS}
                      value={formData.gender || "male"}
                      onChange={(val) =>
                        handleSelectChange("gender", val as UserGender)
                      }
                      className="w-full py-2.5"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuCalendar
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Date of Birth
                    </span>
                    <Input
                      name="dob"
                      type="date"
                      max={new Date().toISOString().split("T")[0]}
                      value={formData.dob ? formData.dob.split("T")[0] : ""}
                      onChange={(e) => {
                        handleInputChange(e);
                        clearFieldError("dob");
                      }}
                      className={getInputErrorClass("dob")}
                    />
                    {renderFieldError("dob")}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <LuMapPin
                      size={13}
                      className="text-indigo-600 dark:text-indigo-200"
                    />
                    Residential Address
                  </span>
                  <Input
                    name="address"
                    type="text"
                    maxLength={250}
                    value={formData.address}
                    onChange={(e) => {
                      handleInputChange(e);
                      clearFieldError("address");
                    }}
                    placeholder="e.g. 42 MG Road, Bangalore, Karnataka"
                    className={getInputErrorClass("address")}
                  />
                  {renderFieldError("address")}
                </div>
              </motion.div>
            )}

            {/* TAB 2: Membership & Plans */}
            {activeTab === "plans" && (
              <motion.div
                key="plans-tab"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-6"
              >
                <div className="flex items-center gap-2.5 pb-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50/90 dark:bg-indigo-500/25 border border-indigo-200/80 dark:border-indigo-400/35 text-indigo-600 dark:text-indigo-200 flex items-center justify-center shrink-0">
                    <LuCrown className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                    Membership & Fitness Subscriptions
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuCrown
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Membership Package
                    </span>
                    <SelectDropdown
                      options={membershipPlanOptions}
                      value={formData.membershipPlanId}
                      onChange={(val) => {
                        handleSelectChange("membershipPlanId", val);
                        clearFieldError("startDate", "endDate");
                      }}
                      placeholder="Select Membership Plan"
                      className="w-full py-2.5"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuUserCheck
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Assigned Trainer
                    </span>
                    <SelectDropdown
                      options={trainerOptions}
                      value={formData.trainerId}
                      onChange={(val) => handleSelectChange("trainerId", val)}
                      placeholder="Select Trainer (Optional)"
                      className="w-full py-2.5"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuCalendar
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Subscription Start Date
                    </span>
                    <Input
                      name="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => {
                        handleInputChange(e);
                        clearFieldError("startDate", "endDate");
                      }}
                      className={getInputErrorClass("startDate")}
                    />
                    {renderFieldError("startDate")}
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuCalendar
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Subscription End Date (Auto-Calculated)
                    </span>
                    <Input
                      name="endDate"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => {
                        handleInputChange(e);
                        clearFieldError("endDate");
                      }}
                      className={getInputErrorClass("endDate")}
                    />
                    {renderFieldError("endDate")}
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuUtensils
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Diet Plan (Optional)
                    </span>
                    <SelectDropdown
                      options={dietPlanOptions}
                      value={formData.dietPlanId}
                      onChange={(val) => handleSelectChange("dietPlanId", val)}
                      placeholder="Select Diet Plan"
                      className="w-full py-2.5"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuDumbbell
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Workout Plan (Optional)
                    </span>
                    <SelectDropdown
                      options={workoutPlanOptions}
                      value={formData.workoutPlanId}
                      onChange={(val) =>
                        handleSelectChange("workoutPlanId", val)
                      }
                      placeholder="Select Workout Plan"
                      className="w-full py-2.5"
                    />
                  </div>
                </div>

                {/* Informative Plan Card */}
                {selectedPlan && (
                  <div className="p-4 rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-200/50 dark:border-indigo-500/20 flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-300">
                      <LuInfo size={16} />
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Selected Plan Details
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-700 dark:text-slate-200">
                      <div>
                        <span className="font-bold">
                          {selectedPlan.planName}
                        </span>
                        {" — "}
                        <span>{selectedPlan.durationMonths} Months Access</span>
                      </div>
                      <div className="font-extrabold text-indigo-600 dark:text-indigo-300">
                        ₹{selectedPlan.price.toLocaleString("en-IN")}
                      </div>
                    </div>
                    {selectedPlan.features &&
                      selectedPlan.features.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {selectedPlan.features.map((feat, idx) => (
                            <span
                              key={idx}
                              className="text-[11px] px-2.5 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 border border-indigo-400/35 font-medium"
                            >
                              {feat}
                            </span>
                          ))}
                        </div>
                      )}
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 3: Emergency Contact & Status */}
            {activeTab === "emergency" && (
              <motion.div
                key="emergency-tab"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-6"
              >
                {/* Emergency Contact Section */}
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50/90 dark:bg-indigo-500/25 border border-indigo-200/80 dark:border-indigo-400/35 text-indigo-600 dark:text-indigo-200 flex items-center justify-center shrink-0">
                      <LuShieldAlert className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                      Emergency Contact Information
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <LuUser
                          size={13}
                          className="text-indigo-600 dark:text-indigo-200"
                        />
                        Contact Full Name
                      </span>
                      <Input
                        name="emergencyName"
                        type="text"
                        maxLength={100}
                        value={formData.emergencyContact?.fullName || ""}
                        onChange={(e) => {
                          handleEmergencyContactChange(
                            "fullName",
                            e.target.value,
                          );
                          clearFieldError("emergencyName");
                        }}
                        placeholder="e.g. Sunita Sharma"
                        className={getInputErrorClass("emergencyName")}
                      />
                      {renderFieldError("emergencyName")}
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <LuPhone
                          size={13}
                          className="text-indigo-600 dark:text-indigo-200"
                        />
                        Contact Phone
                      </span>
                      <Input
                        name="emergencyPhone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={formData.emergencyContact?.phone || ""}
                        onChange={(e) =>
                          handlePhoneInput(
                            e.target.value,
                            "emergencyPhone",
                            (val) => handleEmergencyContactChange("phone", val),
                          )
                        }
                        placeholder="e.g. 9876543211"
                        className={getInputErrorClass("emergencyPhone")}
                      />
                      {renderFieldError("emergencyPhone")}
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <LuContact
                          size={13}
                          className="text-indigo-600 dark:text-indigo-200"
                        />
                        Relationship
                      </span>
                      <Input
                        name="emergencyRelation"
                        type="text"
                        maxLength={50}
                        value={formData.emergencyContact?.relation || ""}
                        onChange={(e) => {
                          handleEmergencyContactChange(
                            "relation",
                            e.target.value,
                          );
                          clearFieldError("emergencyRelation");
                        }}
                        placeholder="e.g. Spouse / Parent"
                        className={getInputErrorClass("emergencyRelation")}
                      />
                      {renderFieldError("emergencyRelation")}
                    </div>
                  </div>
                </div>

                {/* Account Status Section */}
                <div className="flex flex-col gap-4 pt-4 border-t border-slate-200/80 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50/90 dark:bg-indigo-500/25 border border-indigo-200/80 dark:border-indigo-400/35 text-indigo-600 dark:text-indigo-200 flex items-center justify-center shrink-0">
                      <LuUserCheck className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                      Account Status & Permissions
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                        Account Status
                      </span>
                      <SelectDropdown
                        options={STATUS_OPTIONS}
                        value={formData.isActive ? "active" : "inactive"}
                        onChange={(val) =>
                          handleSelectChange("isActive", val === "active")
                        }
                        className="w-full py-2.5"
                      />
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                        User Role
                      </span>
                      <div className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Member (Standard Gym Access)
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Controls & Navigation Footer */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-slate-200/80 dark:border-white/10">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {activeTab === "personal" ? (
                <Button
                  key="btn-cancel"
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => navigate("/member/list")}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              ) : (
                <Button
                  key="btn-prev"
                  type="button"
                  variant="secondary"
                  size="md"
                  disabled={isSubmitting}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveTab(
                      activeTab === "emergency" ? "plans" : "personal",
                    );
                  }}
                >
                  <LuChevronLeft size={16} />
                  <span>Previous</span>
                </Button>
              )}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              {activeTab === "emergency" ? (
                <Button
                  key="btn-submit-member"
                  type="submit"
                  variant="black"
                  size="md"
                  loading={isSubmitting}
                >
                  <LuSave size={16} />
                  <span>{isEditMode ? "Update Member" : "Save Member"}</span>
                </Button>
              ) : (
                <Button
                  key={`btn-next-${activeTab}`}
                  type="button"
                  variant="black"
                  size="md"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleNextTab(
                      activeTab === "personal" ? "plans" : "emergency",
                    );
                  }}
                >
                  <span>
                    {activeTab === "personal"
                      ? "Next: Membership & Plans"
                      : "Next: Emergency & Status"}
                  </span>
                  <LuChevronRight size={16} />
                </Button>
              )}
            </div>
          </div>
        </fieldset>
      </Container>
    </form>
  );
};

const extractIdString = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object") {
    const obj = val as Record<string, string | undefined>;
    return (
      obj.membershipPlanId ||
      obj.dietPlanId ||
      obj.workoutPlanId ||
      obj.userId ||
      obj._id ||
      ""
    );
  }
  return "";
};

const MemberForm = () => {
  const { memberId, id } = useParams<{
    memberId?: string;
    id?: string;
  }>();
  const idToUse = (memberId || id)?.trim();
  const isEditMode = Boolean(idToUse);
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    data: memberResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useMember(idToUse || "", {
    enabled: isEditMode,
  });

  const member = memberResponse?.data;

  const initialData: MemberFormState = useMemo(() => {
    if (!isEditMode || !member) {
      return initialMemberState;
    }

    return {
      fullName: member.fullName || "",
      dob: member.dob ? member.dob.split("T")[0] : "",
      profileImage: member.profileImage || "",
      gender: member.gender || "male",
      email: member.email || "",
      phone: normalizeStoredMobile(member.phone),
      address: member.address || "",
      permissions: member.permissions || ["members"],
      role: member.role || "member",
      isActive: member.isActive ?? true,
      emergencyContact: member.emergencyContact
        ? {
            ...member.emergencyContact,
            phone: normalizeStoredMobile(member.emergencyContact.phone),
          }
        : {
            fullName: "",
            phone: "",
            relation: "",
          },

      membershipPlanId: extractIdString(member.assignment?.membershipPlanId),
      dietPlanId: extractIdString(member.assignment?.dietPlanId),
      workoutPlanId: extractIdString(member.assignment?.workoutPlanId),
      trainerId: extractIdString(member.assignment?.trainerId),
      startDate: member.assignment?.startDate
        ? member.assignment.startDate.split("T")[0]
        : getTodayFormattedDate(),
      endDate: member.assignment?.endDate
        ? member.assignment.endDate.split("T")[0]
        : "",
    };
  }, [isEditMode, member]);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          title={`${isEditMode ? "Update" : "Add"} Member`}
          description={
            isEditMode
              ? "Modify member personal details, active subscriptions, assignments, and status."
              : "Register a new gym member, assign membership packages, personal trainers, and schedules."
          }
        />
        <Button
          variant="black"
          size="sm"
          disabled={isSubmitting}
          onClick={() => navigate("/member/list")}
          aria-label="Back to Members"
        >
          <LuArrowLeft size={16} />
          <span>View all Members</span>
        </Button>
      </div>

      {/* Loading & Error States in Edit Mode */}
      {isEditMode && isError ? (
        <Container
          variant="secondary"
          className="rounded-3xl! p-12 flex flex-col items-center justify-center gap-4 min-h-90 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <LuShieldAlert size={24} />
          </div>
          <div className="flex flex-col gap-1 max-w-md">
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Unable to load member profile
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {error?.message || "Member details could not be retrieved."}
            </p>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate("/member/list")}
            >
              Back to Members
            </Button>
            <Button variant="black" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        </Container>
      ) : isEditMode && isLoading ? (
        <Container
          variant="secondary"
          className="rounded-3xl! p-12 flex flex-col items-center justify-center gap-4 min-h-90"
        >
          <div className="w-10 h-10 border-3 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Loading member profile for editing...
          </p>
        </Container>
      ) : (
        <MemberFormInner
          key={isEditMode ? member?.userId || idToUse : "new-member-form"}
          initialData={initialData}
          isEditMode={isEditMode}
          memberId={idToUse}
          onSubmittingChange={setIsSubmitting}
        />
      )}
    </div>
  );
};

export default MemberForm;
