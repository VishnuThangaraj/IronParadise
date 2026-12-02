import type { TrainerFormState } from "../state/initial-trainer.state";

export type TrainerFormTab = "personal" | "specialization" | "compensation";

export type TrainerFieldKey =
  | "fullName"
  | "email"
  | "phone"
  | "dob"
  | "address"
  | "qualification"
  | "experienceYears"
  | "joinDate"
  | "shiftStart"
  | "shiftEnd"
  | "specialization"
  | "salary"
  | "emergencyName"
  | "emergencyPhone"
  | "emergencyRelation";

export type TrainerFormErrors = Partial<Record<TrainerFieldKey, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_REGEX = /^[a-zA-Z\s.'-]+$/;
const RELATION_REGEX = /^[a-zA-Z\s/'-]+$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Strips non-digit characters from mobile/phone inputs and caps at 10 digits.
 */
export const sanitizePhoneInput = (value: string): string => {
  return value.replace(/\D/g, "").slice(0, 10);
};

/**
 * Strips leading '+91' country code from existing stored phone numbers so the
 * 10-digit mobile field displays cleanly in edit mode.
 */
export const normalizeStoredMobile = (value?: string | null): string => {
  if (!value) return "";
  const stripped = value.trim().replace(/^\+91[\s-]*/, "");
  return sanitizePhoneInput(stripped);
};

/**
 * Strips non-digit characters for integer-like numeric inputs (e.g. experience, salary).
 */
export const sanitizeNumericInput = (value: string): string => {
  return value.replace(/\D/g, "");
};

const validatePhoneDigits = (
  value: string,
  label = "Mobile number",
): string | undefined => {
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  if (/[a-zA-Z]/.test(trimmed)) {
    return `${label} cannot contain letters.`;
  }

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length !== 10) {
    return `${label} must be exactly 10 digits.`;
  }

  return undefined;
};

const calculateAgeFromDateString = (dateStr: string): number | null => {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - parsed.getFullYear();
  const monthDiff = today.getMonth() - parsed.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < parsed.getDate())
  ) {
    age -= 1;
  }
  return age;
};

export const validatePersonalTab = (
  formData: TrainerFormState,
): TrainerFormErrors => {
  const errors: TrainerFormErrors = {};

  const fullName = formData.fullName?.trim() || "";
  if (!fullName) {
    errors.fullName = "Full name is required.";
  } else if (fullName.length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  } else if (fullName.length > 100) {
    errors.fullName = "Full name cannot exceed 100 characters.";
  } else if (!NAME_REGEX.test(fullName)) {
    errors.fullName =
      "Full name can only contain letters, spaces, dots, apostrophes, or hyphens.";
  }

  const email = formData.email?.trim() || "";
  if (!email) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  const phoneError = validatePhoneDigits(formData.phone || "", "Mobile number");
  if (phoneError) {
    errors.phone = phoneError;
  }

  if (formData.dob) {
    const dobDate = new Date(formData.dob);
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (Number.isNaN(dobDate.getTime())) {
      errors.dob = "Please enter a valid date of birth.";
    } else if (dobDate > today) {
      errors.dob = "Date of birth cannot be in the future.";
    } else {
      const age = calculateAgeFromDateString(formData.dob);
      if (age !== null && age < 16) {
        errors.dob = "Trainer must be at least 16 years old.";
      } else if (age !== null && age > 100) {
        errors.dob = "Please enter a valid date of birth.";
      }
    }
  }

  const address = formData.address?.trim() || "";
  if (address && address.length < 5) {
    errors.address = "Address must be at least 5 characters if provided.";
  } else if (address.length > 250) {
    errors.address = "Address cannot exceed 250 characters.";
  }

  return errors;
};

export const validateSpecializationTab = (
  formData: TrainerFormState,
): TrainerFormErrors => {
  const errors: TrainerFormErrors = {};

  const qualification = formData.qualification?.trim() || "";
  if (!qualification) {
    errors.qualification = "Qualification is required.";
  } else if (qualification.length < 2) {
    errors.qualification = "Qualification must be at least 2 characters.";
  } else if (qualification.length > 120) {
    errors.qualification = "Qualification cannot exceed 120 characters.";
  }

  const exp = Number(formData.experienceYears);
  if (Number.isNaN(exp) || exp < 0) {
    errors.experienceYears = "Experience cannot be negative.";
  } else if (exp > 60) {
    errors.experienceYears = "Experience cannot exceed 60 years.";
  }

  if (formData.joinDate) {
    const joinDate = new Date(formData.joinDate);
    const maxFutureDate = new Date();
    maxFutureDate.setFullYear(maxFutureDate.getFullYear() + 1);
    if (Number.isNaN(joinDate.getTime())) {
      errors.joinDate = "Please enter a valid join date.";
    } else if (joinDate.getFullYear() < 1950 || joinDate > maxFutureDate) {
      errors.joinDate = "Join date must be between 1950 and 1 year from now.";
    }
  }

  const shiftStart = formData.shiftTime?.start?.trim() || "";
  const shiftEnd = formData.shiftTime?.end?.trim() || "";
  if (!TIME_REGEX.test(shiftStart)) {
    errors.shiftStart = "Please select a valid shift start time.";
  }
  if (!TIME_REGEX.test(shiftEnd)) {
    errors.shiftEnd = "Please select a valid shift end time.";
  }
  if (
    TIME_REGEX.test(shiftStart) &&
    TIME_REGEX.test(shiftEnd) &&
    shiftStart === shiftEnd
  ) {
    errors.shiftEnd = "Shift end time cannot be the same as start time.";
  }

  if (!formData.specialization || formData.specialization.length === 0) {
    errors.specialization = "Please add at least one specialization area.";
  }

  return errors;
};

export const validateCompensationTab = (
  formData: TrainerFormState,
): TrainerFormErrors => {
  const errors: TrainerFormErrors = {};

  const salary = Number(formData.salary);
  if (Number.isNaN(salary) || salary <= 0) {
    errors.salary = "Monthly base salary must be greater than ₹0.";
  } else if (salary > 10_000_000) {
    errors.salary = "Monthly base salary cannot exceed ₹1,00,00,000.";
  }

  const emergencyName = formData.emergencyContact?.fullName?.trim() || "";
  const emergencyPhone = formData.emergencyContact?.phone?.trim() || "";
  const emergencyRelation = formData.emergencyContact?.relation?.trim() || "";
  const hasAnyEmergencyField = Boolean(
    emergencyName || emergencyPhone || emergencyRelation,
  );

  if (hasAnyEmergencyField) {
    if (!emergencyName) {
      errors.emergencyName = "Emergency contact name is required.";
    } else if (emergencyName.length < 2 || emergencyName.length > 100) {
      errors.emergencyName = "Contact name must be 2 to 100 characters.";
    } else if (!NAME_REGEX.test(emergencyName)) {
      errors.emergencyName =
        "Contact name can only contain letters, spaces, dots, apostrophes, or hyphens.";
    }

    if (!emergencyPhone) {
      errors.emergencyPhone = "Emergency contact mobile number is required.";
    } else {
      const phoneError = validatePhoneDigits(
        emergencyPhone,
        "Contact mobile number",
      );
      if (phoneError) {
        errors.emergencyPhone = phoneError;
      }
    }

    if (!emergencyRelation) {
      errors.emergencyRelation = "Relationship is required.";
    } else if (emergencyRelation.length < 2 || emergencyRelation.length > 50) {
      errors.emergencyRelation = "Relationship must be 2 to 50 characters.";
    } else if (!RELATION_REGEX.test(emergencyRelation)) {
      errors.emergencyRelation =
        "Relationship can only contain letters, spaces, '/', or '-'.";
    }
  }

  return errors;
};

export const validateTrainerTab = (
  tab: TrainerFormTab,
  formData: TrainerFormState,
): TrainerFormErrors => {
  switch (tab) {
    case "personal":
      return validatePersonalTab(formData);
    case "specialization":
      return validateSpecializationTab(formData);
    case "compensation":
      return validateCompensationTab(formData);
  }
};

export const validateTrainerForm = (
  formData: TrainerFormState,
): { errors: TrainerFormErrors; firstInvalidTab: TrainerFormTab | null } => {
  const personalErrors = validatePersonalTab(formData);
  const specializationErrors = validateSpecializationTab(formData);
  const compensationErrors = validateCompensationTab(formData);

  const errors: TrainerFormErrors = {
    ...personalErrors,
    ...specializationErrors,
    ...compensationErrors,
  };

  let firstInvalidTab: TrainerFormTab | null = null;
  if (Object.keys(personalErrors).length > 0) {
    firstInvalidTab = "personal";
  } else if (Object.keys(specializationErrors).length > 0) {
    firstInvalidTab = "specialization";
  } else if (Object.keys(compensationErrors).length > 0) {
    firstInvalidTab = "compensation";
  }

  return { errors, firstInvalidTab };
};
