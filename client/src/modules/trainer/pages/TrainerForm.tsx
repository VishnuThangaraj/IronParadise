import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import type { AppDispatch } from "@/app/store";
import { AnimatePresence, motion } from "motion/react";
import {
  LuArrowLeft,
  LuAward,
  LuBriefcase,
  LuCalendar,
  LuCheck,
  LuChevronLeft,
  LuChevronRight,
  LuClock,
  LuContact,
  LuDumbbell,
  LuMail,
  LuMapPin,
  LuPhone,
  LuPlus,
  LuSave,
  LuShieldAlert,
  LuUser,
  LuWallet,
  LuX,
} from "react-icons/lu";

import Input from "@/shared/components/ui/forms/Input";
import Button from "@/shared/components/ui/buttons/Button";
import PageHeader from "@/shared/components/ui/page/PageHeader";
import Container from "@/shared/components/ui/containers/Container";
import SelectDropdown, {
  type SelectOption,
} from "@/shared/components/ui/dropdown/SelectDropdown";
import { useNavigation } from "@/shared/hooks/useNavigation";
import { useToast } from "@/shared/components/ui/toast";
import type { UserGender } from "@/shared/types/User.types";
import ProfilePhotoUploader from "@/shared/components/ui/upload/ProfilePhotoUploader";

import useTrainer from "../hooks/use-trainer";
import {
  initialTrainerState,
  type TrainerFormState,
} from "../state/initial-trainer.state";
import { fetchTrainerById } from "../redux/trainer.thunks";
import { selectCurrentTrainer } from "../redux/trainer.selector";
import { getErrorMessage } from "@/shared/utils/error-handler";
import {
  normalizeStoredMobile,
  sanitizeNumericInput,
  sanitizePhoneInput,
  validateTrainerForm,
  validateTrainerTab,
  type TrainerFieldKey,
  type TrainerFormErrors,
  type TrainerFormTab,
} from "../validation/trainer.validation";

interface TrainerFormInnerProps {
  initialData: TrainerFormState;
  isEditMode: boolean;
  userId?: string;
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
  { value: "on_leave", label: "On Leave" },
  { value: "terminated", label: "Terminated" },
];

const QUICK_SPECIALIZATIONS = [
  "Strength & Conditioning",
  "Weight Loss & Cardio",
  "Bodybuilding",
  "CrossFit & HIIT",
  "Yoga & Flexibility",
  "Rehabilitation & Mobility",
  "Sports Nutrition",
];

const TrainerFormInner = ({
  initialData,
  isEditMode,
  userId,
  onSubmittingChange,
}: TrainerFormInnerProps) => {
  const { navigate } = useNavigation();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<TrainerFormTab>("personal");
  const [specializationInput, setSpecializationInput] = useState("");
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<TrainerFormErrors>({});

  const {
    formData,
    handleInputChange,
    handleShiftTimeChange,
    handleEmergencyContactChange,
    handleAddSpecialization,
    handleRemoveSpecialization,
    isSubmitting,
    handleSubmitTrainer,
  } = useTrainer(initialData);

  useEffect(() => {
    onSubmittingChange?.(isSubmitting);
  }, [isSubmitting, onSubmittingChange]);

  const clearFieldError = (...fields: TrainerFieldKey[]) => {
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

  const getInputErrorClass = (field: TrainerFieldKey) =>
    errors[field]
      ? "border-rose-400/80! dark:border-rose-500/60! focus:border-rose-500! focus:ring-rose-500/20!"
      : "";

  const renderFieldError = (field: TrainerFieldKey) =>
    errors[field] ? (
      <p className="text-xs font-medium text-rose-500 dark:text-rose-400 mt-1">
        {errors[field]}
      </p>
    ) : null;

  const onAddTag = () => {
    const clean = specializationInput.trim();
    if (!clean) return;
    if (clean.length < 2 || clean.length > 60) {
      setErrors((prev) => ({
        ...prev,
        specialization: "Specialization must be between 2 and 60 characters.",
      }));
      return;
    }
    handleAddSpecialization(clean);
    clearFieldError("specialization");
    setSpecializationInput("");
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onAddTag();
    }
  };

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

  const handleNextTab = (nextTab: TrainerFormTab) => {
    const tabErrors = validateTrainerTab(activeTab, formData);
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
      validateTrainerForm(formData);
    if (firstInvalidTab) {
      setErrors(allErrors);
      setActiveTab(firstInvalidTab);
      addToast({
        type: "error",
        message: "Please fix the highlighted validation errors.",
      });
      return;
    }
    handleSubmitTrainer(e, isEditMode, userId, pendingPhotoFile, () =>
      setPendingPhotoFile(null),
    );
  };

  const tabFieldMap: Record<TrainerFormTab, TrainerFieldKey[]> = {
    personal: ["fullName", "email", "phone", "dob", "address"],
    specialization: [
      "qualification",
      "experienceYears",
      "joinDate",
      "shiftStart",
      "shiftEnd",
      "specialization",
    ],
    compensation: [
      "salary",
      "emergencyName",
      "emergencyPhone",
      "emergencyRelation",
    ],
  };

  const tabs: {
    id: TrainerFormTab;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    step: number;
  }[] = [
    { id: "personal", label: "Personal Details", icon: LuUser, step: 1 },
    {
      id: "specialization",
      label: "Specialization & Shift",
      icon: LuAward,
      step: 2,
    },
    {
      id: "compensation",
      label: "Salary & Emergency",
      icon: LuWallet,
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
        className="w-full! rounded-2xl! p-6 sm:p-8 md:p-10 flex flex-col gap-8 shadow-xl relative overflow-hidden"
      >
        <fieldset disabled={isSubmitting} className="contents">
          {/* Tab Header Selector matching TrainerPayrollTabs design */}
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
                      : activeTab === "specialization"
                        ? "66.6%"
                        : "100%",
                }}
              />
            </div>
          </div>

          {/* Animated Tab Content Container */}
          <AnimatePresence mode="wait">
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
                  onChange={(url) => handleInputChange("profileImage", url)}
                  onFileSelect={setPendingPhotoFile}
                  name={formData.fullName}
                  label="Profile Photo"
                  description="Select a photo for this trainer (JPG, PNG, or WebP up to 5MB)."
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
                        handleInputChange("fullName", e.target.value);
                        clearFieldError("fullName");
                      }}
                      placeholder="e.g. John Doe"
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
                        handleInputChange("email", e.target.value);
                        clearFieldError("email");
                      }}
                      placeholder="e.g. john.doe@gym.com"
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
                          handleInputChange("phone", val),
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
                        handleInputChange("gender", val as UserGender)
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
                        handleInputChange("dob", e.target.value);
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
                    Address
                  </span>
                  <Input
                    name="address"
                    type="text"
                    maxLength={250}
                    value={formData.address}
                    onChange={(e) => {
                      handleInputChange("address", e.target.value);
                      clearFieldError("address");
                    }}
                    placeholder="e.g. 123 Fitness Ave, Suite 4B"
                    className={getInputErrorClass("address")}
                  />
                  {renderFieldError("address")}
                </div>
              </motion.div>
            )}

            {activeTab === "specialization" && (
              <motion.div
                key="specialization-tab"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-6"
              >
                <div className="flex items-center gap-2.5 pb-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50/90 dark:bg-indigo-500/25 border border-indigo-200/80 dark:border-indigo-400/35 text-indigo-600 dark:text-indigo-200 flex items-center justify-center shrink-0">
                    <LuAward className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                    Professional Details & Shift Schedule
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuAward
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Qualification *
                    </span>
                    <Input
                      name="qualification"
                      type="text"
                      maxLength={120}
                      value={formData.qualification}
                      onChange={(e) => {
                        handleInputChange("qualification", e.target.value);
                        clearFieldError("qualification");
                      }}
                      placeholder="e.g. Certified Personal Trainer (ACE / ACSM)"
                      className={getInputErrorClass("qualification")}
                      required
                    />
                    {renderFieldError("qualification")}
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <LuBriefcase
                        size={13}
                        className="text-indigo-600 dark:text-indigo-200"
                      />
                      Experience (Years)
                    </span>
                    <Input
                      name="experienceYears"
                      type="text"
                      inputMode="numeric"
                      maxLength={2}
                      value={String(formData.experienceYears ?? 0)}
                      onChange={(e) => {
                        const sanitized = sanitizeNumericInput(e.target.value);
                        handleInputChange(
                          "experienceYears",
                          sanitized === "" ? 0 : Number(sanitized),
                        );
                        clearFieldError("experienceYears");
                      }}
                      placeholder="e.g. 5"
                      className={getInputErrorClass("experienceYears")}
                    />
                    {renderFieldError("experienceYears")}
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                      Employment Status
                    </span>
                    <SelectDropdown
                      options={STATUS_OPTIONS}
                      value={formData.employmentStatus || "active"}
                      onChange={(val) =>
                        handleInputChange("employmentStatus", val)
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
                      Date Joined
                    </span>
                    <Input
                      name="joinDate"
                      type="date"
                      value={
                        formData.joinDate
                          ? formData.joinDate.split("T")[0]
                          : new Date().toISOString().split("T")[0]
                      }
                      onChange={(e) => {
                        handleInputChange("joinDate", e.target.value);
                        clearFieldError("joinDate");
                      }}
                      className={getInputErrorClass("joinDate")}
                    />
                    {renderFieldError("joinDate")}
                  </div>
                </div>

                {/* Shift Timing Section */}
                <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    <LuClock
                      className="text-indigo-600 dark:text-indigo-200"
                      size={16}
                    />
                    <span>Daily Shift Timing</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                        Shift Start Time
                      </span>
                      <Input
                        name="shiftStart"
                        type="time"
                        value={formData.shiftTime?.start || "09:00"}
                        onChange={(e) => {
                          handleShiftTimeChange("start", e.target.value);
                          clearFieldError("shiftStart", "shiftEnd");
                        }}
                        className={getInputErrorClass("shiftStart")}
                      />
                      {renderFieldError("shiftStart")}
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                        Shift End Time
                      </span>
                      <Input
                        name="shiftEnd"
                        type="time"
                        value={formData.shiftTime?.end || "17:00"}
                        onChange={(e) => {
                          handleShiftTimeChange("end", e.target.value);
                          clearFieldError("shiftStart", "shiftEnd");
                        }}
                        className={getInputErrorClass("shiftEnd")}
                      />
                      {renderFieldError("shiftEnd")}
                    </div>
                  </div>
                </div>

                {/* Specialization Tags & Presets */}
                <div className="flex flex-col gap-3 pt-2">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <LuDumbbell
                      size={13}
                      className="text-indigo-600 dark:text-indigo-200"
                    />
                    Specialization Areas *
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <Input
                        name="specializationInput"
                        type="text"
                        maxLength={60}
                        value={specializationInput}
                        onChange={(e) => {
                          setSpecializationInput(e.target.value);
                          clearFieldError("specialization");
                        }}
                        onKeyDown={handleTagKeyDown}
                        placeholder="Type a specialization and press Enter or Add..."
                        className={getInputErrorClass("specialization")}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="sky"
                      size="md"
                      onClick={onAddTag}
                      aria-label="Add Specialization"
                    >
                      <LuPlus size={16} />
                      <span>Add</span>
                    </Button>
                  </div>

                  {/* Quick Add Preset Tags */}
                  <div className="flex flex-wrap gap-1.5 items-center pt-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">
                      Quick Add:
                    </span>
                    {QUICK_SPECIALIZATIONS.map((preset) => {
                      const exists = formData.specialization?.includes(preset);
                      return (
                        <button
                          key={`preset-${preset}`}
                          type="button"
                          onClick={() => {
                            handleAddSpecialization(preset);
                            clearFieldError("specialization");
                          }}
                          disabled={exists}
                          className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                            exists
                              ? "bg-indigo-50 dark:bg-indigo-500/20 border-indigo-200 dark:border-indigo-400/35 text-indigo-700 dark:text-indigo-100 opacity-65 cursor-not-allowed"
                              : "bg-white/60 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-indigo-50/70 dark:hover:bg-indigo-500/15 hover:border-indigo-300 dark:hover:border-indigo-400/35 hover:text-indigo-700 dark:hover:text-indigo-100"
                          }`}
                        >
                          + {preset}
                        </button>
                      );
                    })}
                  </div>

                  {formData.specialization &&
                  formData.specialization.length > 0 ? (
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      {formData.specialization.map((spec, idx) => (
                        <span
                          key={`spec-tag-${idx}`}
                          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-50/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border border-indigo-200/80 dark:border-indigo-400/35 shadow-xs"
                        >
                          <LuCheck
                            size={14}
                            className="text-indigo-600 dark:text-indigo-200 shrink-0 font-bold"
                          />
                          <span>{spec}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSpecialization(idx)}
                            className="w-4 h-4 rounded-full flex items-center justify-center text-indigo-500 dark:text-indigo-200 hover:text-rose-500 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
                            aria-label={`Remove specialization ${spec}`}
                          >
                            <LuX size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-slate-50/60 dark:bg-white/5 border border-dashed border-slate-200 dark:border-white/15 text-center text-xs text-slate-400">
                      No specializations added yet. Use quick add above or type
                      a custom one.
                    </div>
                  )}
                  {renderFieldError("specialization")}
                </div>
              </motion.div>
            )}

            {activeTab === "compensation" && (
              <motion.div
                key="compensation-tab"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-6"
              >
                {/* Salary Section */}
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2.5 pb-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50/90 dark:bg-indigo-500/25 border border-indigo-200/80 dark:border-indigo-400/35 text-indigo-600 dark:text-indigo-200 flex items-center justify-center shrink-0">
                      <LuWallet className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                      Salary & Compensation Details
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <LuWallet
                          size={13}
                          className="text-indigo-600 dark:text-indigo-200"
                        />
                        Monthly Base Salary (₹) *
                      </span>
                      <Input
                        name="salary"
                        type="text"
                        inputMode="numeric"
                        maxLength={8}
                        value={String(formData.salary ?? 0)}
                        onChange={(e) => {
                          const sanitized = sanitizeNumericInput(
                            e.target.value,
                          );
                          handleInputChange(
                            "salary",
                            sanitized === "" ? 0 : Number(sanitized),
                          );
                          clearFieldError("salary");
                        }}
                        placeholder="e.g. 45000"
                        className={getInputErrorClass("salary")}
                        required
                      />
                      {renderFieldError("salary")}
                    </div>
                  </div>
                </div>

                {/* Emergency Contact Section */}
                <div className="flex flex-col gap-4 pt-4 border-t border-slate-200/80 dark:border-white/10">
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
                        placeholder="e.g. Mary Doe"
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
                        placeholder="e.g. 9876500000"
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
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Controls & Navigation */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-slate-200/80 dark:border-white/10">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {activeTab === "personal" && (
                <Button
                  key="btn-cancel"
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => navigate("/trainer")}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              )}
              {activeTab !== "personal" && (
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
                      activeTab === "compensation"
                        ? "specialization"
                        : "personal",
                    );
                  }}
                >
                  <LuChevronLeft size={16} />
                  <span>Previous</span>
                </Button>
              )}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              {activeTab === "compensation" ? (
                <Button
                  key="btn-submit-trainer"
                  type="submit"
                  variant="black"
                  size="md"
                  loading={isSubmitting}
                >
                  <LuSave size={16} />
                  <span>{isEditMode ? "Update Trainer" : "Save Trainer"}</span>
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
                      activeTab === "personal"
                        ? "specialization"
                        : "compensation",
                    );
                  }}
                >
                  <span>
                    {activeTab === "personal"
                      ? "Next: Specialization"
                      : "Next: Salary & Emergency"}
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

const TrainerForm = () => {
  const { userId, trainerId } = useParams<{
    userId?: string;
    trainerId?: string;
  }>();
  const idToUse = (userId || trainerId)?.trim();
  const isEditMode = Boolean(idToUse);
  const dispatch = useDispatch<AppDispatch>();
  const { navigate } = useNavigation();

  const currentTrainer = useSelector(selectCurrentTrainer);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const matchesCurrent = Boolean(
    isEditMode &&
    idToUse &&
    currentTrainer &&
    (currentTrainer.userId?.toLowerCase() === idToUse.toLowerCase() ||
      currentTrainer._id?.toLowerCase() === idToUse.toLowerCase()),
  );

  const isFetching = Boolean(
    isEditMode && idToUse && !matchesCurrent && !fetchError,
  );

  useEffect(() => {
    if (!isEditMode || !idToUse || matchesCurrent) {
      return;
    }

    let isSubscribed = true;

    dispatch(fetchTrainerById(idToUse))
      .unwrap()
      .catch((err: unknown) => {
        if (isSubscribed) {
          setFetchError(getErrorMessage(err, "Failed to load trainer details"));
        }
      });

    return () => {
      isSubscribed = false;
    };
  }, [isEditMode, idToUse, matchesCurrent, dispatch]);

  const initialData: TrainerFormState =
    isEditMode && currentTrainer
      ? {
          fullName: currentTrainer.fullName || "",
          dob: currentTrainer.dob ? currentTrainer.dob.split("T")[0] : "",
          profileImage: currentTrainer.profileImage || "",
          gender: currentTrainer.gender || "male",
          email: currentTrainer.email || "",
          phone: normalizeStoredMobile(currentTrainer.phone),
          address: currentTrainer.address || "",
          permissions: currentTrainer.permissions || [
            "members",
            "dietplans",
            "workoutplans",
          ],
          role: currentTrainer.role || "trainer",
          emergencyContact: currentTrainer.emergencyContact
            ? {
                ...currentTrainer.emergencyContact,
                phone: normalizeStoredMobile(
                  currentTrainer.emergencyContact.phone,
                ),
              }
            : null,

          joinDate: currentTrainer.joinDate
            ? currentTrainer.joinDate.split("T")[0]
            : "",
          experienceYears: currentTrainer.experienceYears ?? 0,
          specialization: currentTrainer.specialization || ["General"],
          qualification: currentTrainer.qualification || "",
          shiftTime: currentTrainer.shiftTime || {
            start: "09:00",
            end: "17:00",
          },
          employmentStatus: currentTrainer.employmentStatus || "active",
          salary: currentTrainer.salary ?? 0,
        }
      : initialTrainerState;

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          title={`${isEditMode ? "Update" : "Add"} Trainer`}
          description={
            isEditMode
              ? "Modify details, qualification, shift schedule, and salary for this trainer."
              : "Register a new trainer profile and configure details, schedule, and salary."
          }
        />
        <Button
          variant="black"
          size="sm"
          disabled={isSubmitting}
          onClick={() => navigate("/trainer/list")}
          aria-label="Back to Trainers"
        >
          <LuArrowLeft size={16} />
          <span>View all Trainers</span>
        </Button>
      </div>

      {/* Loading & Error states in edit mode */}
      {isEditMode && fetchError ? (
        <Container
          variant="secondary"
          className="rounded-2xl! p-12 flex flex-col items-center justify-center gap-4 min-h-90 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <LuShieldAlert size={24} />
          </div>
          <div className="flex flex-col gap-1 max-w-md">
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Unable to load trainer
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {fetchError}
            </p>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate("/trainer")}
            >
              Back to Trainers
            </Button>
            <Button
              variant="black"
              size="sm"
              onClick={() => {
                if (idToUse) {
                  setFetchError(null);
                  dispatch(fetchTrainerById(idToUse))
                    .unwrap()
                    .catch((err: unknown) => {
                      setFetchError(
                        getErrorMessage(err, "Failed to load trainer details"),
                      );
                    });
                }
              }}
            >
              Retry
            </Button>
          </div>
        </Container>
      ) : isFetching ? (
        <Container
          variant="secondary"
          className="rounded-2xl! p-12 flex flex-col items-center justify-center gap-4 min-h-90"
        >
          <div className="w-10 h-10 border-3 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Loading trainer details for editing...
          </p>
        </Container>
      ) : (
        <TrainerFormInner
          key={
            isEditMode ? currentTrainer?.userId || idToUse : "new-trainer-form"
          }
          initialData={initialData}
          isEditMode={isEditMode}
          userId={idToUse}
          onSubmittingChange={setIsSubmitting}
        />
      )}
    </div>
  );
};

export default TrainerForm;
