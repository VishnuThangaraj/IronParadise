import {
  normalizeStoredMobile,
  sanitizePhoneInput,
  validateEmergencyTab,
  validateMemberForm,
  validatePersonalTab,
  validatePlansTab,
} from "../member.validation.ts";
import type { MemberFormState } from "../../state/initial-member.state.ts";

const assert = (condition: boolean, message: string) => {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
};

const makeValidMember = (
  overrides: Partial<MemberFormState> = {},
): MemberFormState => ({
  fullName: "Rahul Sharma",
  dob: "1996-08-20",
  profileImage: "",
  gender: "male",
  email: "rahul.sharma@example.com",
  phone: "9876543210",
  address: "42 MG Road, Bangalore",
  permissions: ["members"],
  role: "member",
  isActive: true,
  emergencyContact: {
    fullName: "Sunita Sharma",
    phone: "9876543211",
    relation: "Spouse",
  },
  membershipPlanId: "PLAN-001",
  dietPlanId: "",
  workoutPlanId: "",
  trainerId: "",
  startDate: "2026-01-01",
  endDate: "2026-04-01",
  ...overrides,
});

// 1. Phone sanitizers strip letters and cap mobile at 10 digits
assert(
  sanitizePhoneInput("abc98765xyz4321099!") === "9876543210",
  "sanitizePhoneInput strips letters/symbols and caps at 10 digits",
);
assert(
  normalizeStoredMobile("+91 98765 01001") === "9876501001",
  "normalizeStoredMobile strips +91 prefix and formats 10 digits",
);

// 2. Valid member passes all tabs
{
  const result = validateMemberForm(makeValidMember());
  assert(
    result.firstInvalidTab === null && Object.keys(result.errors).length === 0,
    "Valid member passes full form validation",
  );
}

// 3. Personal tab validations
{
  const errors = validatePersonalTab(
    makeValidMember({
      fullName: "R1",
      email: "invalid-email",
      phone: "12345",
      dob: "2099-01-01",
      address: "ab",
    }),
  );
  assert(Boolean(errors.fullName), "Rejects numbers in fullName");
  assert(Boolean(errors.email), "Rejects invalid email");
  assert(Boolean(errors.phone), "Rejects phone number with fewer than 10 digits");
  assert(Boolean(errors.dob), "Rejects future date of birth");
  assert(Boolean(errors.address), "Rejects too-short address");
}

// 4. Plans tab validations
{
  const errors = validatePlansTab(
    makeValidMember({
      membershipPlanId: "PLAN-001",
      startDate: "2026-05-10",
      endDate: "2026-04-01",
    }),
  );
  assert(Boolean(errors.endDate), "Rejects endDate earlier than startDate");

  const missingStartErrors = validatePlansTab(
    makeValidMember({
      membershipPlanId: "PLAN-001",
      startDate: "",
      endDate: "",
    }),
  );
  assert(
    Boolean(missingStartErrors.startDate),
    "Requires startDate when a membership plan is selected",
  );
}

// 5. Emergency contact validations
{
  const errors = validateEmergencyTab(
    makeValidMember({
      emergencyContact: {
        fullName: "Sunita123",
        phone: "12345",
        relation: "",
      },
    }),
  );
  assert(
    Boolean(errors.emergencyName),
    "Rejects digits in emergency contact name",
  );
  assert(Boolean(errors.emergencyPhone), "Rejects invalid emergency phone");
  assert(
    Boolean(errors.emergencyRelation),
    "Requires emergency relationship when contact is partially filled",
  );
}

// 6. Empty emergency contact is optional
{
  const errors = validateEmergencyTab(
    makeValidMember({
      emergencyContact: { fullName: "", phone: "", relation: "" },
    }),
  );
  assert(
    Object.keys(errors).length === 0,
    "Empty emergency contact passes validation",
  );
}

console.log("All member validation assertions passed.");
