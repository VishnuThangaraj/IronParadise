import mongoose from "mongoose";
import connectDB from "../config/database.js";
import MembershipPlanModel from "../modules/membership-plan/membership-plan.model.js";
import DietPlanModel from "../modules/diet-plan/diet-plan.model.js";
import WorkoutPlanModel from "../modules/workout-plan/workout-plan.model.js";
import UserModel from "../modules/user/user.model.js";
import TrainerDetailsModel from "../modules/trainer/trainer-details/trainer-details.model.js";
import TrainerPaymentModel from "../modules/trainer/trainer-payment/trainer-payment.model.js";
import TrainerPaymentReceiptModel from "../modules/trainer/trainer-payment-receipt/trainer-payment-receipt.model.js";
import MemberAssignmentModel from "../modules/member/member-assignment/member-assignment.model.js";
import MemberMeasurementModel from "../modules/member/member-measurement/member-measurement.model.js";
import MemberPaymentModel from "../modules/member/member-payment/member-payment.model.js";
import MemberPaymentReceiptModel from "../modules/member/member-payment-receipt/member-payment-receipt.model.js";
import EventModal from "../modules/event/event.modal.js";
import EnquiryModel from "../modules/enquiry/enquiry.model.js";
import AttendanceModel from "../modules/attendance/attendance.model.js";
import CredentialModel from "../shared/models/credential.model.js";
import CounterModel from "../shared/models/counter.model.js";
import { hashPassword } from "../shared/utils/password.js";
import { membershipPlans } from "./data/membership-plan.js";
import { dietPlans } from "./data/diet-plan.js";
import { workoutPlans } from "./data/workout-plan.js";
import { trainers } from "./data/trainer.js";
import { trainerPayments } from "./data/trainer-payment.js";
import { trainerPaymentReceipts } from "./data/trainer-payment-receipt.js";
import { members } from "./data/member.js";
import { memberAssignments } from "./data/member-assignment.js";
import { memberPayments } from "./data/member-payment.js";
import { memberPaymentReceipts } from "./data/member-payment-receipt.js";
import { memberMeasurements } from "./data/member-measurement.js";
import { events } from "./data/event.js";
import { enquiries } from "./data/enquiry.js";
import { attendances } from "./data/attendance.js";

/**
 * Synchronizes the sequence counter for a given collection prefix.
 */
async function syncCounterSequence(
  counterId: string,
  data: Array<Record<string, any>>,
  idKey: string,
): Promise<number> {
  let maxSequence = 0;

  for (const item of data) {
    const idVal = item[idKey];
    if (typeof idVal === "string") {
      const match = idVal.match(/\d+$/);
      if (match) {
        const sequenceNum = parseInt(match[0], 10);
        if (sequenceNum > maxSequence) {
          maxSequence = sequenceNum;
        }
      }
    }
  }

  if (maxSequence > 0) {
    await CounterModel.findByIdAndUpdate(
      counterId,
      { $set: { sequence: maxSequence } },
      { upsert: true, returnDocument: "after" },
    );
  }

  return maxSequence;
}

/**
 * Seeds membership plans and updates the corresponding auto-increment counter.
 */
async function seedMembershipPlans(): Promise<void> {
  console.log(
    `[INFO] Seeding Membership Plans (${membershipPlans.length} records)...`,
  );

  await MembershipPlanModel.deleteMany({});
  console.log("[INFO] Cleared existing Membership Plans collection.");

  await MembershipPlanModel.insertMany(membershipPlans);
  console.log(`[SUCCESS] Inserted ${membershipPlans.length} Membership Plans.`);

  const maxSeq = await syncCounterSequence(
    "membershipPlan",
    membershipPlans,
    "membershipPlanId",
  );
  const nextId = `MPL-${String(maxSeq + 1).padStart(3, "0")}`;
  console.log(
    `[INFO] Synchronized counter 'membershipPlan' to sequence ${maxSeq}. Next ID: ${nextId}`,
  );
}

/**
 * Seeds diet plans and updates the corresponding auto-increment counter.
 */
async function seedDietPlans(): Promise<void> {
  console.log(`[INFO] Seeding Diet Plans (${dietPlans.length} records)...`);

  await DietPlanModel.deleteMany({});
  console.log("[INFO] Cleared existing Diet Plans collection.");

  await DietPlanModel.insertMany(dietPlans);
  console.log(`[SUCCESS] Inserted ${dietPlans.length} Diet Plans.`);

  const maxSeq = await syncCounterSequence("dietPlan", dietPlans, "dietPlanId");
  const nextId = `DPL-${String(maxSeq + 1).padStart(3, "0")}`;
  console.log(
    `[INFO] Synchronized counter 'dietPlan' to sequence ${maxSeq}. Next ID: ${nextId}`,
  );
}

/**
 * Seeds workout plans and updates the corresponding auto-increment counter.
 */
async function seedWorkoutPlans(): Promise<void> {
  console.log(
    `[INFO] Seeding Workout Plans (${workoutPlans.length} records)...`,
  );

  await WorkoutPlanModel.deleteMany({});
  console.log("[INFO] Cleared existing Workout Plans collection.");

  await WorkoutPlanModel.insertMany(workoutPlans);
  console.log(`[SUCCESS] Inserted ${workoutPlans.length} Workout Plans.`);

  const maxSeq = await syncCounterSequence(
    "workoutPlan",
    workoutPlans,
    "workoutPlanId",
  );
  const nextId = `WPL-${String(maxSeq + 1).padStart(3, "0")}`;
  console.log(
    `[INFO] Synchronized counter 'workoutPlan' to sequence ${maxSeq}. Next ID: ${nextId}`,
  );
}

/**
 * Seeds trainers (users, details, payments, salary receipts, and credentials) and updates counters.
 */
async function seedTrainers(): Promise<void> {
  console.log(`[INFO] Seeding Trainers (${trainers.length} records)...`);

  await UserModel.deleteMany({ role: "trainer" });
  await TrainerDetailsModel.deleteMany({});
  await TrainerPaymentModel.deleteMany({});
  await TrainerPaymentReceiptModel.deleteMany({});
  await CredentialModel.deleteMany({ userType: "trainer" });
  console.log("[INFO] Cleared existing Trainer-related collections.");

  const defaultPasswordHash = await hashPassword("ironparadise@123");
  const trainerPaymentMap = new Map(
    trainerPayments.map((tp) => [tp.userId, tp]),
  );

  const userDocs = [];
  const detailDocs = [];
  const paymentDocs = [];
  const credentialDocs = [];

  for (const trn of trainers) {
    userDocs.push({
      userId: trn.userId,
      fullName: trn.fullName,
      email: trn.email.toLowerCase().trim(),
      phone: trn.phone,
      gender: trn.gender,
      dob: trn.dob ? new Date(trn.dob) : undefined,
      address: trn.address,
      profileImage: trn.profileImage,
      emergencyContact: trn.emergencyContact,
      role: "trainer" as const,
      permissions: ["trainers", "members", "dietplans", "workoutplans"],
      isActive: trn.isActive ?? true,
    });

    detailDocs.push({
      userId: trn.userId,
      qualification: trn.qualification,
      experienceYears: trn.experienceYears ?? 0,
      specialization: trn.specialization ?? ["General"],
      shiftTime: trn.shiftTime,
      joinDate: trn.joinDate ? new Date(trn.joinDate) : new Date(),
      employmentStatus: (trn.employmentStatus ?? "active") as
        | "active"
        | "inactive"
        | "on_leave"
        | "terminated",
    });

    const summary = trainerPaymentMap.get(trn.userId);
    paymentDocs.push({
      userId: trn.userId,
      salary: summary?.salary ?? trn.salary,
      amountDue: summary?.amountDue ?? 0,
      amountPaid: summary?.amountPaid ?? trn.salary,
      paymentStatus: (summary?.paymentStatus ?? "PAID") as
        | "PENDING"
        | "PARTIAL"
        | "PAID"
        | "OVERDUE",
      lastAccruedMonth: summary?.lastAccruedMonth ?? null,
    });

    credentialDocs.push({
      userId: trn.userId,
      userType: "trainer" as const,
      passwordHash: defaultPasswordHash,
    });
  }

  const receiptDocs = trainerPaymentReceipts.map((r) => ({
    userId: r.userId,
    receiptNumber: r.receiptNumber,
    amount: r.amount,
    paymentDate: new Date(r.paymentDate),
    paymentMethod: r.paymentMethod as
      | "CASH"
      | "UPI"
      | "BANK_TRANSFER"
      | "CHEQUE"
      | "OTHER",
    ...(r.transactionId ? { transactionId: r.transactionId } : {}),
    salaryMonth: r.salaryMonth,
    ...(r.notes ? { notes: r.notes } : {}),
    createdAt: r.createdAt ? new Date(r.createdAt) : new Date(r.paymentDate),
    updatedAt: r.updatedAt ? new Date(r.updatedAt) : new Date(r.paymentDate),
  }));

  await UserModel.insertMany(userDocs);
  await TrainerDetailsModel.insertMany(detailDocs);
  await TrainerPaymentModel.insertMany(paymentDocs);
  if (receiptDocs.length > 0) {
    await TrainerPaymentReceiptModel.insertMany(receiptDocs);
  }
  await CredentialModel.insertMany(credentialDocs);
  console.log(
    `[SUCCESS] Inserted ${trainers.length} Trainers (Users, Details, ${paymentDocs.length} Payroll Summaries, ${receiptDocs.length} Salary Receipts, Credentials).`,
  );

  const maxSeq = await syncCounterSequence("trainer", trainers, "userId");
  const nextId = `TRN-${String(maxSeq + 1).padStart(3, "0")}`;
  console.log(
    `[INFO] Synchronized counter 'trainer' to sequence ${maxSeq}. Next ID: ${nextId}`,
  );

  if (receiptDocs.length > 0) {
    const maxReceiptSeq = await syncCounterSequence(
      "trainerReceipt",
      trainerPaymentReceipts,
      "receiptNumber",
    );
    const nextReceiptId = `TPR-${String(maxReceiptSeq + 1).padStart(5, "0")}`;
    console.log(
      `[INFO] Synchronized counter 'trainerReceipt' to sequence ${maxReceiptSeq}. Next ID: ${nextReceiptId}`,
    );
  }
}

/**
 * Seeds members (users, assignments, and credentials) and updates member & assignment counters.
 */
async function seedMembers(): Promise<void> {
  console.log(`[INFO] Seeding Members (${members.length} records)...`);

  await UserModel.deleteMany({ role: "member" });
  await MemberAssignmentModel.deleteMany({});
  await MemberPaymentModel.deleteMany({});
  await MemberPaymentReceiptModel.deleteMany({});
  await CredentialModel.deleteMany({ userType: "member" });
  console.log("[INFO] Cleared existing Member-related collections.");

  const defaultPasswordHash = await hashPassword("ironparadise@123");

  const userDocs = [];
  const credentialDocs = [];

  for (const mbr of members) {
    userDocs.push({
      userId: mbr.userId,
      fullName: mbr.fullName,
      email: mbr.email.toLowerCase().trim(),
      phone: mbr.phone,
      gender: mbr.gender,
      dob: mbr.dob ? new Date(mbr.dob) : undefined,
      address: mbr.address,
      profileImage: mbr.profileImage,
      emergencyContact: mbr.emergencyContact,
      role: "member" as const,
      permissions: mbr.permissions ?? ["members", "dietplans", "workoutplans"],
      isActive: mbr.isActive ?? true,
    });

    credentialDocs.push({
      userId: mbr.userId,
      userType: "member" as const,
      passwordHash: defaultPasswordHash,
    });
  }

  const assignmentDocs = memberAssignments.map((asgn) => ({
    assignmentId: asgn.assignmentId,
    userId: asgn.userId,
    membershipPlanId: asgn.membershipPlanId ?? null,
    dietPlanId: asgn.dietPlanId ?? null,
    workoutPlanId: asgn.workoutPlanId ?? null,
    trainerId: asgn.trainerId ?? null,
    startDate: asgn.startDate ? new Date(asgn.startDate) : new Date(),
    endDate: asgn.endDate ? new Date(asgn.endDate) : new Date(),
    status: (asgn.status ?? "ACTIVE") as "ACTIVE" | "EXPIRED" | "CANCELLED",
    createdAt: asgn.createdAt
      ? new Date(asgn.createdAt)
      : asgn.startDate
        ? new Date(asgn.startDate)
        : new Date(),
    updatedAt: asgn.updatedAt
      ? new Date(asgn.updatedAt)
      : asgn.startDate
        ? new Date(asgn.startDate)
        : new Date(),
  }));

  await UserModel.insertMany(userDocs);
  if (assignmentDocs.length > 0) {
    await MemberAssignmentModel.insertMany(assignmentDocs);
  }
  await CredentialModel.insertMany(credentialDocs);

  const paymentDocs = memberPayments.map((pay) => ({
    paymentId: pay.paymentId,
    userId: pay.userId,
    assignmentId: pay.assignmentId,
    totalAmount: pay.totalAmount,
    amountPaid: pay.amountPaid,
    amountDue: pay.amountDue,
    dueDate: new Date(pay.dueDate),
    paymentStatus: pay.paymentStatus as
      | "PENDING"
      | "PARTIAL"
      | "PAID"
      | "OVERDUE",
    createdAt: pay.createdAt ? new Date(pay.createdAt) : new Date(pay.dueDate),
    updatedAt: pay.updatedAt ? new Date(pay.updatedAt) : new Date(pay.dueDate),
  }));

  const receiptDocs = memberPaymentReceipts.map((rcpt) => ({
    receiptNumber: rcpt.receiptNumber,
    paymentId: rcpt.paymentId,
    userId: rcpt.userId,
    amountPaid: rcpt.amountPaid,
    paymentDate: new Date(rcpt.paymentDate),
    paymentMethod: rcpt.paymentMethod as
      | "UPI"
      | "BANK_TRANSFER"
      | "CASH"
      | "CARD"
      | "OTHER",
    ...(rcpt.referenceNumber ? { referenceNumber: rcpt.referenceNumber } : {}),
    ...(rcpt.remarks ? { remarks: rcpt.remarks } : {}),
    createdAt: rcpt.createdAt
      ? new Date(rcpt.createdAt)
      : new Date(rcpt.paymentDate),
    updatedAt: rcpt.updatedAt
      ? new Date(rcpt.updatedAt)
      : new Date(rcpt.paymentDate),
  }));

  if (paymentDocs.length > 0) {
    await MemberPaymentModel.insertMany(paymentDocs);
  }
  if (receiptDocs.length > 0) {
    await MemberPaymentReceiptModel.insertMany(receiptDocs);
  }

  console.log(
    `[SUCCESS] Inserted ${members.length} Members, ${assignmentDocs.length} Assignments, ${paymentDocs.length} Payments, and ${receiptDocs.length} Receipts.`,
  );

  const maxMemberSeq = await syncCounterSequence("member", members, "userId");
  const nextMemberId = `MBR-${String(maxMemberSeq + 1).padStart(3, "0")}`;
  console.log(
    `[INFO] Synchronized counter 'member' to sequence ${maxMemberSeq}. Next ID: ${nextMemberId}`,
  );

  if (assignmentDocs.length > 0) {
    const maxAssignmentSeq = await syncCounterSequence(
      "assignment",
      assignmentDocs,
      "assignmentId",
    );
    const nextAssignmentId = `MAS-${String(maxAssignmentSeq + 1).padStart(3, "0")}`;
    console.log(
      `[INFO] Synchronized counter 'assignment' to sequence ${maxAssignmentSeq}. Next ID: ${nextAssignmentId}`,
    );
  }

  if (paymentDocs.length > 0) {
    const maxPaymentSeq = await syncCounterSequence(
      "payment",
      paymentDocs,
      "paymentId",
    );
    console.log(
      `[INFO] Synchronized counter 'payment' to sequence ${maxPaymentSeq}.`,
    );
  }
  if (receiptDocs.length > 0) {
    const maxReceiptSeq = await syncCounterSequence(
      "memberReceipt",
      receiptDocs,
      "receiptNumber",
    );
    console.log(
      `[INFO] Synchronized counter 'memberReceipt' to sequence ${maxReceiptSeq}.`,
    );
  }
}

/**
 * Seeds member measurements (20 records per member).
 */
async function seedMemberMeasurements(): Promise<void> {
  console.log(
    `[INFO] Seeding Member Measurements (${memberMeasurements.length} records)...`,
  );

  await MemberMeasurementModel.deleteMany({});
  console.log("[INFO] Cleared existing Member Measurements collection.");

  const measurementDocs = memberMeasurements.map((m) => ({
    userId: m.userId,
    recordedDate: new Date(m.recordedDate),
    height: m.height,
    weight: m.weight,
    bmi: m.bmi,
    bodyFat: m.bodyFat,
    muscleMass: m.muscleMass,
    notes: m.notes,
  }));

  await MemberMeasurementModel.insertMany(measurementDocs);
  console.log(
    `[SUCCESS] Inserted ${measurementDocs.length} Member Measurements (${measurementDocs.length / members.length} per user).`,
  );
}

/**
 * Seeds events and updates the corresponding auto-increment counter.
 */
async function seedEvents(): Promise<void> {
  console.log(`[INFO] Seeding Events (${events.length} records)...`);

  await EventModal.deleteMany({});
  console.log("[INFO] Cleared existing Events collection.");

  const eventDocs = events.map((e) => ({
    eventId: e.eventId,
    title: e.title,
    description: e.description,
    date: new Date(e.date),
    time: e.time,
    visibility: e.visibility,
    isActive: e.isActive ?? true,
  }));

  await EventModal.insertMany(eventDocs);
  console.log(`[SUCCESS] Inserted ${eventDocs.length} Events.`);

  const maxSeq = await syncCounterSequence("event", events, "eventId");
  const nextId = `EVT-${String(maxSeq + 1).padStart(3, "0")}`;
  console.log(
    `[INFO] Synchronized counter 'event' to sequence ${maxSeq}. Next ID: ${nextId}`,
  );
}

/**
 * Seeds enquiries and updates the corresponding auto-increment counter.
 */
async function seedEnquiries(): Promise<void> {
  console.log(`[INFO] Seeding Enquiries (${enquiries.length} records)...`);

  await EnquiryModel.deleteMany({});
  console.log("[INFO] Cleared existing Enquiries collection.");

  const enquiryDocs = enquiries.map((enq) => ({
    enquiryId: enq.enquiryId,
    fullName: enq.fullName,
    email: enq.email.toLowerCase().trim(),
    phone: enq.phone ?? "",
    role: enq.role ?? "visitor",
    subject: enq.subject,
    message: enq.message,
    replied: enq.replied ?? false,
    replyMessage: enq.replyMessage
      ? {
          subject: enq.replyMessage.subject,
          message: enq.replyMessage.message,
          repliedAt: enq.replyMessage.repliedAt
            ? new Date(enq.replyMessage.repliedAt)
            : undefined,
        }
      : undefined,
    createdAt: enq.createdAt ? new Date(enq.createdAt) : new Date(),
    updatedAt: enq.updatedAt ? new Date(enq.updatedAt) : new Date(),
  }));

  await EnquiryModel.insertMany(enquiryDocs);
  console.log(`[SUCCESS] Inserted ${enquiries.length} Enquiries.`);

  const maxSeq = await syncCounterSequence("enquiry", enquiries, "enquiryId");
  const nextId = `ENQ-${String(maxSeq + 1).padStart(3, "0")}`;
  console.log(
    `[INFO] Synchronized counter 'enquiry' to sequence ${maxSeq}. Next ID: ${nextId}`,
  );
}

/**
 * Seeds attendance records and updates the corresponding auto-increment counter.
 */
async function seedAttendance(): Promise<void> {
  console.log(`[INFO] Seeding Attendance (${attendances.length} records)...`);

  await AttendanceModel.deleteMany({});
  console.log("[INFO] Cleared existing Attendance collection.");

  const attendanceDocs = attendances.map((att) => ({
    attendanceId: att.attendanceId,
    userId: att.userId,
    role: att.role as "trainer" | "member",
    date: new Date(att.date),
    checkIn: new Date(att.checkIn),
    checkOut: att.checkOut ? new Date(att.checkOut) : null,
    durationMinutes: att.durationMinutes ?? 0,
    status: att.status as
      | "present"
      | "absent"
      | "checked_in"
      | "checked_out"
      | "late"
      | "half_day",
    entryMethod: att.entryMethod as
      | "kiosk"
      | "manual"
      | "qr"
      | "rfid"
      | "biometric",
    notes: att.notes ?? "",
  }));

  await AttendanceModel.insertMany(attendanceDocs);
  console.log(
    `[SUCCESS] Inserted ${attendanceDocs.length} Attendance records.`,
  );

  const maxSeq = await syncCounterSequence(
    "attendance",
    attendances,
    "attendanceId",
  );
  const nextId = `ATT-${String(maxSeq + 1).padStart(3, "0")}`;
  console.log(
    `[INFO] Synchronized counter 'attendance' to sequence ${maxSeq}. Next ID: ${nextId}`,
  );
}

/**
 * Seeds the initial admin user from environment variables if no admin exists.
 */
async function seedAdmin(): Promise<void> {
  const existingAdmin = await UserModel.findOne({ role: "admin" });
  if (existingAdmin) {
    console.log(
      `[INFO] Admin user already exists (${existingAdmin.email}). Skipping admin seed.`,
    );
    return;
  }

  const fullName = process.env.ADMIN_FULL_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  const gender = (process.env.ADMIN_GENDER?.trim() || "male") as
    | "male"
    | "female"
    | "other";
  const phone = process.env.ADMIN_PHONE?.trim() || "";
  const address = process.env.ADMIN_ADDRESS?.trim() || "";
  const profileImage = process.env.ADMIN_PROFILE_IMAGE?.trim() || "";

  if (!fullName || !email || !password) {
    console.warn(
      "[WARN] Missing ADMIN_FULL_NAME, ADMIN_EMAIL, or ADMIN_PASSWORD in .env. Skipping admin seed.",
    );
    return;
  }

  const userId = "ADM-001";
  const passwordHash = await hashPassword(password);

  await UserModel.create({
    userId,
    fullName,
    email,
    phone,
    gender,
    address,
    profileImage,
    role: "admin",
    permissions: [
      "admins",
      "trainers",
      "members",
      "dietplans",
      "workoutplans",
      "memberships",
      "events",
      "enquiry",
      "attendance",
      "message",
    ],
    isActive: true,
  });

  await CredentialModel.create({
    userId,
    userType: "admin",
    passwordHash,
  });

  await CounterModel.findByIdAndUpdate(
    "admin",
    { $set: { sequence: 1 } },
    { upsert: true, returnDocument: "after" },
  );

  console.log(
    `[SUCCESS] Seeded initial Admin user (${email}, userId: ${userId}).`,
  );
}

/**
 * Primary seed runner.
 */
async function runSeed(): Promise<void> {
  const startTime = Date.now();
  console.log("[INFO] Initiating database seeding process...");

  try {
    await connectDB();

    await seedAdmin();
    await seedMembershipPlans();
    await seedDietPlans();
    await seedWorkoutPlans();
    await seedTrainers();
    await seedMembers();
    await seedMemberMeasurements();
    await seedEvents();
    await seedEnquiries();
    await seedAttendance();

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(
      `[SUCCESS] Database seeding completed successfully in ${duration}s.`,
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[ERROR] Database seeding failed: ${message}`);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log("[INFO] Database connection closed.");
    process.exit(0);
  }
}

runSeed();
