import type { MemberFormState } from "../state/initial-member.state";

export type MemberFormTab = "personal" | "plans" | "emergency";

export type MemberFieldKey =
  | "fullName"
  | "email"
  | "phone"
  | "dob"
  | "address"
  | "startDate"
  | "endDate"
  | "emergencyName"
  | "emergencyPhone"
  | "emergencyRelation";

export type MemberFormErrors = Partial<Record<MemberFieldKey, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_REGEX = /^[a-zA-Z\s.'-]+$/;
const RELATION_REGEX = /^[a-zA-Z\s/'-]+$/;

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
  formData: MemberFormState,
): MemberFormErrors => {
  const errors: MemberFormErrors = {};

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
      if (age !== null && age < 10) {
        errors.dob = "Member must be at least 10 years old.";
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

export const validatePlansTab = (
  formData: MemberFormState,
): MemberFormErrors => {
  const errors: MemberFormErrors = {};

  const hasPlan = Boolean(formData.membershipPlanId?.trim());
  const startDateStr = formData.startDate?.trim() || "";
  const endDateStr = formData.endDate?.trim() || "";

  let parsedStart: Date | null = null;
  if (startDateStr) {
    const d = new Date(startDateStr);
    const maxFuture = new Date();
    maxFuture.setFullYear(maxFuture.getFullYear() + 2);
    if (Number.isNaN(d.getTime())) {
      errors.startDate = "Please enter a valid subscription start date.";
    } else if (d.getFullYear() < 1950 || d > maxFuture) {
      errors.startDate =
        "Start date must be between 1950 and 2 years from now.";
    } else {
      parsedStart = d;
    }
  } else if (hasPlan) {
    errors.startDate =
      "Subscription start date is required when a membership plan is selected.";
  }

  if (endDateStr) {
    const parsedEnd = new Date(endDateStr);
    if (Number.isNaN(parsedEnd.getTime())) {
      errors.endDate = "Please enter a valid subscription end date.";
    } else if (parsedStart && parsedEnd < parsedStart) {
      errors.endDate = "End date cannot be earlier than start date.";
    }
  }

  return errors;
};

export const validateEmergencyTab = (
  formData: MemberFormState,
): MemberFormErrors => {
  const errors: MemberFormErrors = {};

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

export const validateMemberTab = (
  tab: MemberFormTab,
  formData: MemberFormState,
): MemberFormErrors => {
  switch (tab) {
    case "personal":
      return validatePersonalTab(formData);
    case "plans":
      return validatePlansTab(formData);
    case "emergency":
      return validateEmergencyTab(formData);
  }
};

export const validateMemberForm = (
  formData: MemberFormState,
): { errors: MemberFormErrors; firstInvalidTab: MemberFormTab | null } => {
  const personalErrors = validatePersonalTab(formData);
  const plansErrors = validatePlansTab(formData);
  const emergencyErrors = validateEmergencyTab(formData);

  const errors: MemberFormErrors = {
    ...personalErrors,
    ...plansErrors,
    ...emergencyErrors,
  };

  let firstInvalidTab: MemberFormTab | null = null;
  if (Object.keys(personalErrors).length > 0) {
    firstInvalidTab = "personal";
  } else if (Object.keys(plansErrors).length > 0) {
    firstInvalidTab = "plans";
  } else if (Object.keys(emergencyErrors).length > 0) {
    firstInvalidTab = "emergency";
  }

  return { errors, firstInvalidTab };
};
