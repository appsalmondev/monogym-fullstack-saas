import { z } from "zod";

// Enums
export const MembershipStatusSchema = z.enum(["active", "expired", "frozen", "cancelled"]);
export type MembershipStatus = z.infer<typeof MembershipStatusSchema>;

export const PaymentStatusSchema = z.enum(["pending", "completed", "failed", "refunded", "partially_refunded"]);
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;

export const PaymentMethodSchema = z.enum(["cash", "card", "transfer", "midtrans", "xendit"]);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

export const CheckInMethodSchema = z.enum(["qr", "rfid", "manual"]);
export type CheckInMethod = z.infer<typeof CheckInMethodSchema>;

export const BookingStatusSchema = z.enum(["confirmed", "cancelled", "waitlist", "completed"]);
export type BookingStatus = z.infer<typeof BookingStatusSchema>;

export const ClassTypeSchema = z.enum(["group", "personal", "workshop"]);
export type ClassType = z.infer<typeof ClassTypeSchema>;

export const UserRoleSchema = z.enum(["super_admin", "owner", "staff", "trainer", "member"]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const GenderSchema = z.enum(["male", "female", "other"]);
export type Gender = z.infer<typeof GenderSchema>;

// Gym schemas
export const GymSettingsSchema = z.object({
    checkinEnabled: z.boolean().default(true),
    classBookingEnabled: z.boolean().default(true),
    paymentEnabled: z.boolean().default(true),
    waitlistEnabled: z.boolean().default(true),
    autoCancelClasses: z.boolean().default(false),
    cancelTimeframe: z.number().default(24), // hours
});

export const GymSchema = z.object({
    id: z.string().uuid(),
    name: z.string().min(1),
    description: z.string().optional(),
    address: z.string().min(1),
    phone: z.string().min(1),
    email: z.string().email(),
    logo: z.string().url().optional(),
    timezone: z.string().default("UTC"),
    currency: z.string().default("USD"),
    settings: GymSettingsSchema.optional(),
    ownerId: z.string(),
    isActive: z.boolean().default(true),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// Member schemas
export const EmergencyContactSchema = z.object({
    name: z.string(),
    phone: z.string(),
    relationship: z.string(),
});

export const MedicalInfoSchema = z.object({
    conditions: z.array(z.string()),
    allergies: z.array(z.string()),
    medications: z.array(z.string()),
    emergencyNotes: z.string(),
});

export const MemberSchema = z.object({
    id: z.string().uuid(),
    userId: z.string(),
    gymId: z.string().uuid(),
    memberNumber: z.string(),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    dateOfBirth: z.date().optional(),
    gender: GenderSchema.optional(),
    phone: z.string().min(1),
    emergencyContact: EmergencyContactSchema.optional(),
    medicalInfo: MedicalInfoSchema.optional(),
    address: z.string().optional(),
    qrCode: z.string().optional(),
    rfidCard: z.string().optional(),
    photo: z.string().url().optional(),
    notes: z.string().optional(),
    joinDate: z.date(),
    isActive: z.boolean().default(true),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// Membership Package schemas
export const MembershipRestrictionsSchema = z.object({
    peakHoursOnly: z.boolean().default(false),
    classRestrictions: z.array(z.string()),
    facilityRestrictions: z.array(z.string()),
});

export const MembershipPackageSchema = z.object({
    id: z.string().uuid(),
    gymId: z.string().uuid(),
    name: z.string().min(1),
    description: z.string().optional(),
    type: z.string().min(1), // "monthly", "annual", "punch_card", "trial"
    durationMonths: z.number().int().positive().optional(),
    classCredits: z.number().int().nonnegative().optional(),
    personalTrainingSessions: z.number().int().nonnegative().optional(),
    price: z.number().nonnegative(),
    setupFee: z.number().nonnegative().default(0),
    billingCycle: z.string().optional(), // "monthly", "quarterly", "annually"
    accessLevel: z.string().min(1), // "basic", "premium", "all_access"
    features: z.array(z.string()).optional(),
    restrictions: MembershipRestrictionsSchema.optional(),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().nonnegative().default(0),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// Trainer schemas
export const CertificationSchema = z.object({
    name: z.string(),
    issuer: z.string(),
    issueDate: z.date(),
    expiryDate: z.date().optional(),
    certificateUrl: z.string().url().optional(),
});

export const TrainerAvailabilitySchema = z.object({
    dayOfWeek: z.number().int().min(0).max(6), // 0-6 (Sunday-Saturday)
    startTime: z.string(), // "09:00"
    endTime: z.string(), // "17:00"
    breakTimes: z.array(z.object({
        start: z.string(),
        end: z.string(),
    })).optional(),
});

export const TrainerSchema = z.object({
    id: z.string().uuid(),
    userId: z.string(),
    gymId: z.string().uuid(),
    employeeId: z.string().optional(),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    specialties: z.array(z.string()).optional(),
    certifications: z.array(CertificationSchema).optional(),
    bio: z.string().optional(),
    photo: z.string().url().optional(),
    hourlyRate: z.number().nonnegative().optional(),
    commissionRate: z.number().min(0).max(100).optional(), // percentage
    maxClients: z.number().int().positive().default(50),
    currentClients: z.number().int().nonnegative().default(0),
    availability: z.array(TrainerAvailabilitySchema).optional(),
    isActive: z.boolean().default(true),
    hireDate: z.date(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// Class Type schemas
export const ClassTypeSchema = z.object({
    id: z.string().uuid(),
    gymId: z.string().uuid(),
    name: z.string().min(1),
    description: z.string().optional(),
    category: z.string().min(1), // "cardio", "strength", "yoga", "dance", etc.
    duration: z.number().int().positive(), // minutes
    maxCapacity: z.number().int().positive(),
    minCapacity: z.number().int().positive().default(1),
    price: z.number().nonnegative().default(0),
    requiredEquipment: z.array(z.string()).optional(),
    skillLevel: z.string().min(1), // "beginner", "intermediate", "advanced", "all_levels"
    color: z.string().default("#3B82F6"),
    isActive: z.boolean().default(true),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// Gym Class schemas
export const RecurringPatternSchema = z.object({
    type: z.enum(["daily", "weekly", "monthly"]),
    interval: z.number().int().positive(),
    daysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
    endDate: z.date().optional(),
});

export const GymClassSchema = z.object({
    id: z.string().uuid(),
    gymId: z.string().uuid(),
    classTypeId: z.string().uuid(),
    trainerId: z.string().uuid().optional(),
    title: z.string().min(1),
    description: z.string().optional(),
    startTime: z.date(),
    endTime: z.date(),
    location: z.string().optional(),
    capacity: z.number().int().positive(),
    bookedCount: z.number().int().nonnegative().default(0),
    waitlistCount: z.number().int().nonnegative().default(0),
    status: z.string().default("scheduled"), // "scheduled", "ongoing", "completed", "cancelled"
    price: z.number().nonnegative().default(0),
    isRecurring: z.boolean().default(false),
    recurringPattern: RecurringPatternSchema.optional(),
    notes: z.string().optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// Class Booking schemas
export const ClassBookingSchema = z.object({
    id: z.string().uuid(),
    classId: z.string().uuid(),
    memberId: z.string().uuid(),
    status: BookingStatusSchema.default("confirmed"),
    bookedAt: z.date(),
    cancelledAt: z.date().optional(),
    cancelReason: z.string().optional(),
    waitlistedAt: z.date().optional(),
    promotedFromWaitlistAt: z.date().optional(),
    checkedInAt: z.date().optional(),
    notes: z.string().optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// Check-in schemas
export const CheckInSchema = z.object({
    id: z.string().uuid(),
    memberId: z.string().uuid(),
    gymId: z.string().uuid(),
    classId: z.string().uuid().optional(),
    method: CheckInMethodSchema,
    checkInTime: z.date(),
    checkOutTime: z.date().optional(),
    device: z.string().optional(), // device identifier for check-in kiosk
    location: z.string().optional(),
    notes: z.string().optional(),
    synced: z.boolean().default(true), // for offline support
    createdAt: z.date(),
});

// Payment schemas
export const PaymentSchema = z.object({
    id: z.string().uuid(),
    gymId: z.string().uuid(),
    memberId: z.string().uuid().optional(),
    memberIdMembership: z.string().uuid().optional(),
    classBookingId: z.string().uuid().optional(),
    type: z.string().min(1), // "membership", "class_fee", "personal_training", "product", "penalty"
    description: z.string().min(1),
    amount: z.number().nonnegative(),
    tax: z.number().nonnegative().default(0),
    status: PaymentStatusSchema.default("pending"),
    method: PaymentMethodSchema.optional(),
    paymentGateway: z.string().optional(), // "midtrans", "xendit", "manual"
    externalTransactionId: z.string().optional(),
    gatewayFee: z.number().nonnegative().default(0),
    dueDate: z.date().optional(),
    paidAt: z.date().optional(),
    refundedAt: z.date().optional(),
    refundAmount: z.number().nonnegative().optional(),
    refundReason: z.string().optional(),
    failureReason: z.string().optional(),
    retryCount: z.number().int().nonnegative().default(0),
    nextRetryAt: z.date().optional(),
    metadata: z.record(z.any()).optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// Expense schemas
export const ExpenseRecurringPatternSchema = z.object({
    type: z.enum(["monthly", "quarterly", "annually"]),
    endDate: z.date().optional(),
});

export const ExpenseSchema = z.object({
    id: z.string().uuid(),
    gymId: z.string().uuid(),
    category: z.string().min(1), // "rent", "utilities", "salaries", "equipment", "marketing"
    description: z.string().min(1),
    amount: z.number().nonnegative(),
    date: z.date(),
    vendor: z.string().optional(),
    receiptUrl: z.string().url().optional(),
    approvedBy: z.string().optional(),
    approvedAt: z.date().optional(),
    isRecurring: z.boolean().default(false),
    recurringPattern: ExpenseRecurringPatternSchema.optional(),
    metadata: z.record(z.any()).optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// Notification schemas
export const NotificationSchema = z.object({
    id: z.string().uuid(),
    userId: z.string(),
    gymId: z.string().uuid(),
    type: z.string().min(1), // "payment_due", "class_reminder", "membership_expiry", etc.
    title: z.string().min(1),
    message: z.string().min(1),
    data: z.record(z.any()).optional(),
    isRead: z.boolean().default(false),
    sentAt: z.date(),
    readAt: z.date().optional(),
    createdAt: z.date(),
});

// Activity Log schemas
export const ActivityLogSchema = z.object({
    id: z.string().uuid(),
    gymId: z.string().uuid(),
    userId: z.string(),
    action: z.string().min(1), // "member_created", "class_booked", "payment_received", etc.
    entityType: z.string().min(1), // "member", "class", "payment", etc.
    entityId: z.string().min(1),
    details: z.record(z.any()).optional(),
    ipAddress: z.string().optional(),
    userAgent: z.string().optional(),
    timestamp: z.date(),
});

// User Role schemas
export const UserRoleAssignmentSchema = z.object({
    userId: z.string(),
    gymId: z.string().uuid(),
    role: UserRoleSchema,
    isActive: z.boolean().default(true),
    assignedAt: z.date(),
});

// Export all types
export type Gym = z.infer<typeof GymSchema>;
export type GymSettings = z.infer<typeof GymSettingsSchema>;
export type Member = z.infer<typeof MemberSchema>;
export type EmergencyContact = z.infer<typeof EmergencyContactSchema>;
export type MedicalInfo = z.infer<typeof MedicalInfoSchema>;
export type MembershipPackage = z.infer<typeof MembershipPackageSchema>;
export type MembershipRestrictions = z.infer<typeof MembershipRestrictionsSchema>;
export type Trainer = z.infer<typeof TrainerSchema>;
export type Certification = z.infer<typeof CertificationSchema>;
export type TrainerAvailability = z.infer<typeof TrainerAvailabilitySchema>;
export type ClassType = z.infer<typeof ClassTypeSchema>;
export type GymClass = z.infer<typeof GymClassSchema>;
export type RecurringPattern = z.infer<typeof RecurringPatternSchema>;
export type ClassBooking = z.infer<typeof ClassBookingSchema>;
export type CheckIn = z.infer<typeof CheckInSchema>;
export type Payment = z.infer<typeof PaymentSchema>;
export type Expense = z.infer<typeof ExpenseSchema>;
export type ExpenseRecurringPattern = z.infer<typeof ExpenseRecurringPatternSchema>;
export type Notification = z.infer<typeof NotificationSchema>;
export type ActivityLog = z.infer<typeof ActivityLogSchema>;
export type UserRoleAssignment = z.infer<typeof UserRoleAssignmentSchema>;

// Dashboard and Analytics types
export interface DashboardStats {
    totalMembers: number;
    activeMembers: number;
    totalRevenue: number;
    monthlyRevenue: number;
    todayCheckIns: number;
    upcomingClasses: number;
    newSignupsThisMonth: number;
    membershipExpiryThisMonth: number;
}

export interface RevenueData {
    date: string;
    revenue: number;
    membership: number;
    classes: number;
    personalTraining: number;
    products: number;
}

export interface CheckInData {
    date: string;
    checkIns: number;
    uniqueMembers: number;
    peakHour: string;
}

export interface ClassUtilizationData {
    className: string;
    totalClasses: number;
    averageAttendance: number;
    utilizationRate: number;
    revenue: number;
}

export interface MemberRetentionData {
    month: string;
    newMembers: number;
    cancelledMembers: number;
    retentionRate: number;
}

// Form types for creating/updating entities
export interface CreateMemberForm {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth?: Date;
    gender?: Gender;
    address?: string;
    emergencyContact?: EmergencyContact;
    medicalInfo?: MedicalInfo;
    membershipPackageId: string;
    autoRenew?: boolean;
}

export interface CreateClassForm {
    title: string;
    description?: string;
    classTypeId: string;
    trainerId?: string;
    startTime: Date;
    endTime: Date;
    location?: string;
    capacity: number;
    price?: number;
    isRecurring?: boolean;
    recurringPattern?: RecurringPattern;
    notes?: string;
}

export interface CreatePaymentForm {
    memberId?: string;
    type: string;
    description: string;
    amount: number;
    method?: PaymentMethod;
    dueDate?: Date;
    metadata?: Record<string, any>;
}

// API Response types
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

// WebSocket message types
export interface WebSocketMessage {
    type: string;
    data: any;
    timestamp: Date;
}

export interface CheckInNotification extends WebSocketMessage {
    type: 'check_in';
    data: {
        memberId: string;
        memberName: string;
        checkInTime: Date;
        method: CheckInMethod;
    };
}

export interface BookingNotification extends WebSocketMessage {
    type: 'booking';
    data: {
        classId: string;
        className: string;
        memberId: string;
        memberName: string;
        status: BookingStatus;
    };
}