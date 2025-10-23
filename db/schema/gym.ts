import {
    pgTable,
    text,
    timestamp,
    boolean,
    integer,
    decimal,
    jsonb,
    uuid,
    pgEnum,
    primaryKey
} from "drizzle-orm/pg-core";

// Enums
export const membershipStatusEnum = pgEnum("membership_status", ["active", "expired", "frozen", "cancelled"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "completed", "failed", "refunded", "partially_refunded"]);
export const paymentMethodEnum = pgEnum("payment_method", ["cash", "card", "transfer", "midtrans", "xendit"]);
export const checkInMethodEnum = pgEnum("check_in_method", ["qr", "rfid", "manual"]);
export const bookingStatusEnum = pgEnum("booking_status", ["confirmed", "cancelled", "waitlist", "completed"]);
export const classTypeEnum = pgEnum("class_type", ["group", "personal", "workshop"]);
export const genderEnum = pgEnum("gender", ["male", "female", "other"]);

// Gyms table for multi-tenant support
export const gym = pgTable("gym", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description"),
    address: text("address").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    logo: text("logo"),
    timezone: text("timezone").default("UTC").notNull(),
    currency: text("currency").default("USD").notNull(),
    settings: jsonb("settings").$type<{
        checkinEnabled: boolean;
        classBookingEnabled: boolean;
        paymentEnabled: boolean;
        waitlistEnabled: boolean;
        autoCancelClasses: boolean;
        cancelTimeframe: number; // hours
    }>(),
    ownerId: text("owner_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Extend user table with role and gym association
export const userRole = pgTable("user_role", {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    gymId: uuid("gym_id").notNull().references(() => gym.id, { onDelete: "cascade" }),
    role: text("role").notNull(), // "super_admin", "owner", "staff", "trainer", "member"
    isActive: boolean("is_active").default(true).notNull(),
    assignedAt: timestamp("assigned_at").defaultNow().notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.userId, table.gymId] })
}));

// Member profiles
export const member = pgTable("member", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    gymId: uuid("gym_id").notNull().references(() => gym.id, { onDelete: "cascade" }),
    memberNumber: text("member_number").notNull().unique(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    dateOfBirth: timestamp("date_of_birth"),
    gender: genderEnum("gender"),
    phone: text("phone").notNull(),
    emergencyContact: jsonb("emergency_contact").$type<{
        name: string;
        phone: string;
        relationship: string;
    }>(),
    medicalInfo: jsonb("medical_info").$type<{
        conditions: string[];
        allergies: string[];
        medications: string[];
        emergencyNotes: string;
    }>(),
    address: text("address"),
    qrCode: text("qr_code").unique(),
    rfidCard: text("rfid_card").unique(),
    photo: text("photo"),
    notes: text("notes"),
    joinDate: timestamp("join_date").defaultNow().notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Membership packages
export const membershipPackage = pgTable("membership_package", {
    id: uuid("id").primaryKey().defaultRandom(),
    gymId: uuid("gym_id").notNull().references(() => gym.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    type: text("type").notNull(), // "monthly", "annual", "punch_card", "trial"
    durationMonths: integer("duration_months"),
    classCredits: integer("class_credits"),
    personalTrainingSessions: integer("personal_training_sessions"),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    setupFee: decimal("setup_fee", { precision: 10, scale: 2 }).default("0.00"),
    billingCycle: text("billing_cycle"), // "monthly", "quarterly", "annually"
    accessLevel: text("access_level").notNull(), // "basic", "premium", "all_access"
    features: jsonb("features").$type<string[]>(),
    restrictions: jsonb("restrictions").$type<{
        peakHoursOnly: boolean;
        classRestrictions: string[];
        facilityRestrictions: string[];
    }>(),
    isActive: boolean("is_active").default(true).notNull(),
    sortOrder: integer("sort_order").default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Member memberships
export const memberMembership = pgTable("member_membership", {
    id: uuid("id").primaryKey().defaultRandom(),
    memberId: uuid("member_id").notNull().references(() => member.id, { onDelete: "cascade" }),
    packageId: uuid("package_id").notNull().references(() => membershipPackage.id, { onDelete: "cascade" }),
    status: membershipStatusEnum("status").default("active").notNull(),
    startDate: timestamp("start_date").defaultNow().notNull(),
    endDate: timestamp("end_date"),
    creditsUsed: integer("credits_used").default(0),
    sessionsUsed: integer("sessions_used").default(0),
    autoRenew: boolean("auto_renew").default(false),
    cancelledAt: timestamp("cancelled_at"),
    cancelReason: text("cancel_reason"),
    frozenAt: timestamp("frozen_at"),
    unfreezeDate: timestamp("unfreeze_date"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Trainers
export const trainer = pgTable("trainer", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    gymId: uuid("gym_id").notNull().references(() => gym.id, { onDelete: "cascade" }),
    employeeId: text("employee_id").unique(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    specialties: jsonb("specialties").$type<string[]>(),
    certifications: jsonb("certifications").$type<{
        name: string;
        issuer: string;
        issueDate: Date;
        expiryDate?: Date;
        certificateUrl?: string;
    }[]>(),
    bio: text("bio"),
    photo: text("photo"),
    hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }),
    commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }), // percentage
    maxClients: integer("max_clients").default(50),
    currentClients: integer("current_clients").default(0),
    availability: jsonb("availability").$type<{
        dayOfWeek: number; // 0-6 (Sunday-Saturday)
        startTime: string; // "09:00"
        endTime: string; // "17:00"
        breakTimes: {
            start: string;
            end: string;
        }[];
    }[]>(),
    isActive: boolean("is_active").default(true).notNull(),
    hireDate: timestamp("hire_date").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Class types
export const classType = pgTable("class_type", {
    id: uuid("id").primaryKey().defaultRandom(),
    gymId: uuid("gym_id").notNull().references(() => gym.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    category: text("category").notNull(), // "cardio", "strength", "yoga", "dance", etc.
    duration: integer("duration").notNull(), // minutes
    maxCapacity: integer("max_capacity").notNull(),
    minCapacity: integer("min_capacity").default(1),
    price: decimal("price", { precision: 8, scale: 2 }).default("0.00"),
    requiredEquipment: jsonb("required_equipment").$type<string[]>(),
    skillLevel: text("skill_level").notNull(), // "beginner", "intermediate", "advanced", "all_levels"
    color: text("color").default("#3B82F6"), // for UI calendar
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Classes/Sessions
export const gymClass = pgTable("gym_class", {
    id: uuid("id").primaryKey().defaultRandom(),
    gymId: uuid("gym_id").notNull().references(() => gym.id, { onDelete: "cascade" }),
    classTypeId: uuid("class_type_id").notNull().references(() => classType.id, { onDelete: "restrict" }),
    trainerId: uuid("trainer_id").references(() => trainer.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    description: text("description"),
    startTime: timestamp("start_time").notNull(),
    endTime: timestamp("end_time").notNull(),
    location: text("location"),
    capacity: integer("capacity").notNull(),
    bookedCount: integer("booked_count").default(0),
    waitlistCount: integer("waitlist_count").default(0),
    status: text("status").default("scheduled").notNull(), // "scheduled", "ongoing", "completed", "cancelled"
    price: decimal("price", { precision: 8, scale: 2 }).default("0.00"),
    isRecurring: boolean("is_recurring").default(false),
    recurringPattern: jsonb("recurring_pattern").$type<{
        type: "daily" | "weekly" | "monthly";
        interval: number;
        daysOfWeek?: number[];
        endDate?: Date;
    }>(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Class bookings
export const classBooking = pgTable("class_booking", {
    id: uuid("id").primaryKey().defaultRandom(),
    classId: uuid("class_id").notNull().references(() => gymClass.id, { onDelete: "cascade" }),
    memberId: uuid("member_id").notNull().references(() => member.id, { onDelete: "cascade" }),
    status: bookingStatusEnum("status").default("confirmed").notNull(),
    bookedAt: timestamp("booked_at").defaultNow().notNull(),
    cancelledAt: timestamp("cancelled_at"),
    cancelReason: text("cancel_reason"),
    waitlistedAt: timestamp("waitlisted_at"),
    promotedFromWaitlistAt: timestamp("promoted_from_waitlist_at"),
    checkedInAt: timestamp("checked_in_at"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.classId, table.memberId] })
}));

// Check-ins
export const checkIn = pgTable("check_in", {
    id: uuid("id").primaryKey().defaultRandom(),
    memberId: uuid("member_id").notNull().references(() => member.id, { onDelete: "cascade" }),
    gymId: uuid("gym_id").notNull().references(() => gym.id, { onDelete: "cascade" }),
    classId: uuid("class_id").references(() => gymClass.id, { onDelete: "set null" }),
    method: checkInMethodEnum("method").notNull(),
    checkInTime: timestamp("check_in_time").defaultNow().notNull(),
    checkOutTime: timestamp("check_out_time"),
    device: text("device"), // device identifier for check-in kiosk
    location: text("location"),
    notes: text("notes"),
    synced: boolean("synced").default(true).notNull(), // for offline support
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Payments
export const payment = pgTable("payment", {
    id: uuid("id").primaryKey().defaultRandom(),
    gymId: uuid("gym_id").notNull().references(() => gym.id, { onDelete: "cascade" }),
    memberId: uuid("member_id").references(() => member.id, { onDelete: "set null" }),
    memberIdMembership: uuid("member_id_membership").references(() => memberMembership.id, { onDelete: "set null" }),
    classBookingId: uuid("class_booking_id").references(() => classBooking.id, { onDelete: "set null" }),
    type: text("type").notNull(), // "membership", "class_fee", "personal_training", "product", "penalty"
    description: text("description").notNull(),
    amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
    tax: decimal("tax", { precision: 8, scale: 2 }).default("0.00"),
    status: paymentStatusEnum("status").default("pending").notNull(),
    method: paymentMethodEnum("method"),
    paymentGateway: text("payment_gateway"), // "midtrans", "xendit", "manual"
    externalTransactionId: text("external_transaction_id").unique(),
    gatewayFee: decimal("gateway_fee", { precision: 8, scale: 2 }).default("0.00"),
    dueDate: timestamp("due_date"),
    paidAt: timestamp("paid_at"),
    refundedAt: timestamp("refunded_at"),
    refundAmount: decimal("refund_amount", { precision: 10, scale: 2 }),
    refundReason: text("refund_reason"),
    failureReason: text("failure_reason"),
    retryCount: integer("retry_count").default(0),
    nextRetryAt: timestamp("next_retry_at"),
    metadata: jsonb("metadata").$type<Record<string, any>>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Expense tracking
export const expense = pgTable("expense", {
    id: uuid("id").primaryKey().defaultRandom(),
    gymId: uuid("gym_id").notNull().references(() => gym.id, { onDelete: "cascade" }),
    category: text("category").notNull(), // "rent", "utilities", "salaries", "equipment", "marketing"
    description: text("description").notNull(),
    amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
    date: timestamp("date").notNull(),
    vendor: text("vendor"),
    receiptUrl: text("receipt_url"),
    approvedBy: text("approved_by").references(() => user.id, { onDelete: "set null" }),
    approvedAt: timestamp("approved_at"),
    isRecurring: boolean("is_recurring").default(false),
    recurringPattern: jsonb("recurring_pattern").$type<{
        type: "monthly" | "quarterly" | "annually";
        endDate?: Date;
    }>(),
    metadata: jsonb("metadata").$type<Record<string, any>>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Notifications
export const notification = pgTable("notification", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    gymId: uuid("gym_id").notNull().references(() => gym.id, { onDelete: "cascade" }),
    type: text("type").notNull(), // "payment_due", "class_reminder", "membership_expiry", etc.
    title: text("title").notNull(),
    message: text("message").notNull(),
    data: jsonb("data").$type<Record<string, any>>(),
    isRead: boolean("is_read").default(false).notNull(),
    sentAt: timestamp("sent_at").defaultNow().notNull(),
    readAt: timestamp("read_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Activity logs
export const activityLog = pgTable("activity_log", {
    id: uuid("id").primaryKey().defaultRandom(),
    gymId: uuid("gym_id").notNull().references(() => gym.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    action: text("action").notNull(), // "member_created", "class_booked", "payment_received", etc.
    entityType: text("entity_type").notNull(), // "member", "class", "payment", etc.
    entityId: text("entity_id").notNull(),
    details: jsonb("details").$type<Record<string, any>>(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Import the user table from auth schema
import { user } from "./auth";