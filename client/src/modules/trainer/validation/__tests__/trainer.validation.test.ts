import {
  normalizeStoredMobile,
  sanitizeNumericInput,
  sanitizePhoneInput,
  validateCompensationTab,
  validatePersonalTab,
  validateSpecializationTab,
  validateTrainerForm,
} from "../trainer.validation.ts";
import type { TrainerFormState } from "../../state/initial-trainer.state.ts";

const assert = (condition: boolean, message: string) => {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
};

const makeValidTrainer = (
  overrides: Partial<TrainerFormState> = {},
): TrainerFormState => ({
  fullName: "John Doe",
  dob: "1995-05-15",
  profileImage: "",
  gender: "male",
  email: "john.doe@gym.com",
  phone: "9876543210",
  address: "123 Fitness Ave",
  permissions: ["members", "dietplans", "workoutplans"],
  role: "trainer",
  emergencyContact: {
    fullName: "Mary Doe",
    phone: "9876500000",
    relation: "Spouse",
  },
  joinDate: "2024-01-10",
  experienceYears: 4,
  salary: 45000,
  specialization: ["Strength & Conditioning"],
  qualification: "ACE Certified",
  shiftTime: { start: "09:00", end: "17:00" },
  employmentStatus: "active",
  ...overrides,
});

// 1. Phone & numeric sanitizers strip letters and cap mobile at 10 digits
assert(
  sanitizePhoneInput("abc98765xyz4321099!") === "9876543210",
  "sanitizePhoneInput strips letters/symbols and caps at 10 digits",
);
assert(
  normalizeStoredMobile("+91 98765 01001") === "9876501001",
  "normalizeStoredMobile strips +91 prefix and formats 10 digits",
);
assert(
  sanitizeNumericInput("12ab-5e0") === "1250",
  "sanitizeNumericInput keeps only digits",
);

// 2. Valid trainer passes all tabs
{
  const result = validateTrainerForm(makeValidTrainer());
  assert(
    result.firstInvalidTab === null && Object.keys(result.errors).length === 0,
    "Valid trainer passes full form validation",
  );
}

// 3. Personal tab validations
{
  const errors = validatePersonalTab(
    makeValidTrainer({
      fullName: "J1",
      email: "not-an-email",
      phone: "12345678901",
      dob: "2099-01-01",
      address: "ab",
    }),
  );
  assert(Boolean(errors.fullName), "Rejects numbers in fullName");
  assert(Boolean(errors.email), "Rejects invalid email");
  assert(Boolean(errors.phone), "Rejects phone number with more than 10 digits");
  assert(Boolean(errors.dob), "Rejects future date of birth");
  assert(Boolean(errors.address), "Rejects too-short address");
}

// 4. Specialization tab validations
{
  const errors = validateSpecializationTab(
    makeValidTrainer({
      qualification: "",
      experienceYears: -2,
      shiftTime: { start: "09:00", end: "09:00" },
      specialization: [],
    }),
  );
  assert(Boolean(errors.qualification), "Requires qualification");
  assert(Boolean(errors.experienceYears), "Rejects negative experience");
  assert(Boolean(errors.shiftEnd), "Rejects identical shift start/end");
  assert(Boolean(errors.specialization), "Requires at least one specialization");
}

// 5. Compensation & emergency contact validations
{
  const errors = validateCompensationTab(
    makeValidTrainer({
      salary: 0,
      emergencyContact: {
        fullName: "Mary123",
        phone: "12345",
        relation: "",
      },
    }),
  );
  assert(Boolean(errors.salary), "Requires salary > 0");
  assert(Boolean(errors.emergencyName), "Rejects digits in emergency contact name");
  assert(Boolean(errors.emergencyPhone), "Rejects invalid emergency phone");
  assert(Boolean(errors.emergencyRelation), "Requires emergency relationship when contact is partially filled");
}

// 6. Empty emergency contact is optional
{
  const errors = validateCompensationTab(
    makeValidTrainer({
      emergencyContact: null,
    }),
  );
  assert(
    Object.keys(errors).length === 0,
    "Allows null/empty emergency contact",
  );
}

console.log("All trainer validation assertions passed.");
