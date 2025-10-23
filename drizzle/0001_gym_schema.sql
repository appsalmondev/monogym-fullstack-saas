-- Gyms table for multi-tenant support
CREATE TABLE IF NOT EXISTS "gym" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "name" text NOT NULL,
    "description" text,
    "address" text NOT NULL,
    "phone" text NOT NULL,
    "email" text NOT NULL,
    "logo" text,
    "timezone" text DEFAULT 'UTC' NOT NULL,
    "currency" text DEFAULT 'USD' NOT NULL,
    "settings" jsonb,
    "owner_id" text NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Extend user table with role and gym association
CREATE TABLE IF NOT EXISTS "user_role" (
    "user_id" text NOT NULL,
    "gym_id" uuid NOT NULL,
    "role" text NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "assigned_at" timestamp DEFAULT now() NOT NULL,
    PRIMARY KEY("user_id", "gym_id")
);

-- Member profiles
CREATE TABLE IF NOT EXISTS "member" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" text NOT NULL,
    "gym_id" uuid NOT NULL,
    "member_number" text NOT NULL,
    "first_name" text NOT NULL,
    "last_name" text NOT NULL,
    "date_of_birth" timestamp,
    "gender" text,
    "phone" text NOT NULL,
    "emergency_contact" jsonb,
    "medical_info" jsonb,
    "address" text,
    "qr_code" text,
    "rfid_card" text,
    "photo" text,
    "notes" text,
    "join_date" timestamp DEFAULT now() NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    UNIQUE("member_number"),
    UNIQUE("qr_code"),
    UNIQUE("rfid_card")
);

-- Membership packages
CREATE TABLE IF NOT EXISTS "membership_package" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "gym_id" uuid NOT NULL,
    "name" text NOT NULL,
    "description" text,
    "type" text NOT NULL,
    "duration_months" integer,
    "class_credits" integer,
    "personal_training_sessions" integer,
    "price" decimal(10,2) NOT NULL,
    "setup_fee" decimal(10,2) DEFAULT '0.00',
    "billing_cycle" text,
    "access_level" text NOT NULL,
    "features" jsonb,
    "restrictions" jsonb,
    "is_active" boolean DEFAULT true NOT NULL,
    "sort_order" integer DEFAULT 0,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Member memberships
CREATE TABLE IF NOT EXISTS "member_membership" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "member_id" uuid NOT NULL,
    "package_id" uuid NOT NULL,
    "status" text DEFAULT 'active' NOT NULL,
    "start_date" timestamp DEFAULT now() NOT NULL,
    "end_date" timestamp,
    "credits_used" integer DEFAULT 0,
    "sessions_used" integer DEFAULT 0,
    "auto_renew" boolean DEFAULT false,
    "cancelled_at" timestamp,
    "cancel_reason" text,
    "frozen_at" timestamp,
    "unfreeze_date" timestamp,
    "notes" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Trainers
CREATE TABLE IF NOT EXISTS "trainer" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" text NOT NULL,
    "gym_id" uuid NOT NULL,
    "employee_id" text,
    "first_name" text NOT NULL,
    "last_name" text NOT NULL,
    "specialties" jsonb,
    "certifications" jsonb,
    "bio" text,
    "photo" text,
    "hourly_rate" decimal(8,2),
    "commission_rate" decimal(5,2),
    "max_clients" integer DEFAULT 50,
    "current_clients" integer DEFAULT 0,
    "availability" jsonb,
    "is_active" boolean DEFAULT true NOT NULL,
    "hire_date" timestamp DEFAULT now() NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    UNIQUE("employee_id")
);

-- Class types
CREATE TABLE IF NOT EXISTS "class_type" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "gym_id" uuid NOT NULL,
    "name" text NOT NULL,
    "description" text,
    "category" text NOT NULL,
    "duration" integer NOT NULL,
    "max_capacity" integer NOT NULL,
    "min_capacity" integer DEFAULT 1,
    "price" decimal(8,2) DEFAULT '0.00',
    "required_equipment" jsonb,
    "skill_level" text NOT NULL,
    "color" text DEFAULT '#3B82F6',
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Classes/Sessions
CREATE TABLE IF NOT EXISTS "gym_class" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "gym_id" uuid NOT NULL,
    "class_type_id" uuid NOT NULL,
    "trainer_id" uuid,
    "title" text NOT NULL,
    "description" text,
    "start_time" timestamp NOT NULL,
    "end_time" timestamp NOT NULL,
    "location" text,
    "capacity" integer NOT NULL,
    "booked_count" integer DEFAULT 0,
    "waitlist_count" integer DEFAULT 0,
    "status" text DEFAULT 'scheduled' NOT NULL,
    "price" decimal(8,2) DEFAULT '0.00',
    "is_recurring" boolean DEFAULT false,
    "recurring_pattern" jsonb,
    "notes" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Class bookings
CREATE TABLE IF NOT EXISTS "class_booking" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "class_id" uuid NOT NULL,
    "member_id" uuid NOT NULL,
    "status" text DEFAULT 'confirmed' NOT NULL,
    "booked_at" timestamp DEFAULT now() NOT NULL,
    "cancelled_at" timestamp,
    "cancel_reason" text,
    "waitlisted_at" timestamp,
    "promoted_from_waitlist_at" timestamp,
    "checked_in_at" timestamp,
    "notes" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    PRIMARY KEY("class_id", "member_id")
);

-- Check-ins
CREATE TABLE IF NOT EXISTS "check_in" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "member_id" uuid NOT NULL,
    "gym_id" uuid NOT NULL,
    "class_id" uuid,
    "method" text NOT NULL,
    "check_in_time" timestamp DEFAULT now() NOT NULL,
    "check_out_time" timestamp,
    "device" text,
    "location" text,
    "notes" text,
    "synced" boolean DEFAULT true NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
);

-- Payments
CREATE TABLE IF NOT EXISTS "payment" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "gym_id" uuid NOT NULL,
    "member_id" uuid,
    "member_id_membership" uuid,
    "class_booking_id" uuid,
    "type" text NOT NULL,
    "description" text NOT NULL,
    "amount" decimal(10,2) NOT NULL,
    "tax" decimal(8,2) DEFAULT '0.00',
    "status" text DEFAULT 'pending' NOT NULL,
    "method" text,
    "payment_gateway" text,
    "external_transaction_id" text,
    "gateway_fee" decimal(8,2) DEFAULT '0.00',
    "due_date" timestamp,
    "paid_at" timestamp,
    "refunded_at" timestamp,
    "refund_amount" decimal(10,2),
    "refund_reason" text,
    "failure_reason" text,
    "retry_count" integer DEFAULT 0,
    "next_retry_at" timestamp,
    "metadata" jsonb,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    UNIQUE("external_transaction_id")
);

-- Expense tracking
CREATE TABLE IF NOT EXISTS "expense" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "gym_id" uuid NOT NULL,
    "category" text NOT NULL,
    "description" text NOT NULL,
    "amount" decimal(10,2) NOT NULL,
    "date" timestamp NOT NULL,
    "vendor" text,
    "receipt_url" text,
    "approved_by" text,
    "approved_at" timestamp,
    "is_recurring" boolean DEFAULT false,
    "recurring_pattern" jsonb,
    "metadata" jsonb,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Notifications
CREATE TABLE IF NOT EXISTS "notification" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" text NOT NULL,
    "gym_id" uuid NOT NULL,
    "type" text NOT NULL,
    "title" text NOT NULL,
    "message" text NOT NULL,
    "data" jsonb,
    "is_read" boolean DEFAULT false NOT NULL,
    "sent_at" timestamp DEFAULT now() NOT NULL,
    "read_at" timestamp,
    "created_at" timestamp DEFAULT now() NOT NULL
);

-- Activity logs
CREATE TABLE IF NOT EXISTS "activity_log" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "gym_id" uuid NOT NULL,
    "user_id" text NOT NULL,
    "action" text NOT NULL,
    "entity_type" text NOT NULL,
    "entity_id" text NOT NULL,
    "details" jsonb,
    "ip_address" text,
    "user_agent" text,
    "timestamp" timestamp DEFAULT now() NOT NULL
);

-- Foreign Key Constraints
DO $$ BEGIN
    ALTER TABLE "gym" ADD CONSTRAINT "gym_owner_id_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE no action;

    ALTER TABLE "user_role" ADD CONSTRAINT "user_role_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "user_role" ADD CONSTRAINT "user_role_gym_id_gym_id_fk" FOREIGN KEY ("gym_id") REFERENCES "gym"("id") ON DELETE CASCADE ON UPDATE no action;

    ALTER TABLE "member" ADD CONSTRAINT "member_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "member" ADD CONSTRAINT "member_gym_id_gym_id_fk" FOREIGN KEY ("gym_id") REFERENCES "gym"("id") ON DELETE CASCADE ON UPDATE no action;

    ALTER TABLE "membership_package" ADD CONSTRAINT "membership_package_gym_id_gym_id_fk" FOREIGN KEY ("gym_id") REFERENCES "gym"("id") ON DELETE CASCADE ON UPDATE no action;

    ALTER TABLE "member_membership" ADD CONSTRAINT "member_membership_member_id_member_id_fk" FOREIGN KEY ("member_id") REFERENCES "member"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "member_membership" ADD CONSTRAINT "member_membership_package_id_membership_package_id_fk" FOREIGN KEY ("package_id") REFERENCES "membership_package"("id") ON DELETE CASCADE ON UPDATE no action;

    ALTER TABLE "trainer" ADD CONSTRAINT "trainer_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "trainer" ADD CONSTRAINT "trainer_gym_id_gym_id_fk" FOREIGN KEY ("gym_id") REFERENCES "gym"("id") ON DELETE CASCADE ON UPDATE no action;

    ALTER TABLE "class_type" ADD CONSTRAINT "class_type_gym_id_gym_id_fk" FOREIGN KEY ("gym_id") REFERENCES "gym"("id") ON DELETE CASCADE ON UPDATE no action;

    ALTER TABLE "gym_class" ADD CONSTRAINT "gym_class_gym_id_gym_id_fk" FOREIGN KEY ("gym_id") REFERENCES "gym"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "gym_class" ADD CONSTRAINT "gym_class_class_type_id_class_type_id_fk" FOREIGN KEY ("class_type_id") REFERENCES "class_type"("id") ON DELETE no action;
    ALTER TABLE "gym_class" ADD CONSTRAINT "gym_class_trainer_id_trainer_id_fk" FOREIGN KEY ("trainer_id") REFERENCES "trainer"("id") ON DELETE set null ON UPDATE no action;

    ALTER TABLE "class_booking" ADD CONSTRAINT "class_booking_class_id_gym_class_id_fk" FOREIGN KEY ("class_id") REFERENCES "gym_class"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "class_booking" ADD CONSTRAINT "class_booking_member_id_member_id_fk" FOREIGN KEY ("member_id") REFERENCES "member"("id") ON DELETE CASCADE ON UPDATE no action;

    ALTER TABLE "check_in" ADD CONSTRAINT "check_in_member_id_member_id_fk" FOREIGN KEY ("member_id") REFERENCES "member"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "check_in" ADD CONSTRAINT "check_in_gym_id_gym_id_fk" FOREIGN KEY ("gym_id") REFERENCES "gym"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "check_in" ADD CONSTRAINT "check_in_class_id_gym_class_id_fk" FOREIGN KEY ("class_id") REFERENCES "gym_class"("id") ON DELETE set null ON UPDATE no action;

    ALTER TABLE "payment" ADD CONSTRAINT "payment_gym_id_gym_id_fk" FOREIGN KEY ("gym_id") REFERENCES "gym"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "payment" ADD CONSTRAINT "payment_member_id_member_id_fk" FOREIGN KEY ("member_id") REFERENCES "member"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payment" ADD CONSTRAINT "payment_member_id_membership_member_membership_id_fk" FOREIGN KEY ("member_id_membership") REFERENCES "member_membership"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payment" ADD CONSTRAINT "payment_class_booking_id_class_booking_id_fk" FOREIGN KEY ("class_booking_id") REFERENCES "class_booking"("id") ON DELETE set null ON UPDATE no action;

    ALTER TABLE "expense" ADD CONSTRAINT "expense_gym_id_gym_id_fk" FOREIGN KEY ("gym_id") REFERENCES "gym"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "expense" ADD CONSTRAINT "expense_approved_by_user_id_fk" FOREIGN KEY ("approved_by") REFERENCES "user"("id") ON DELETE set null ON UPDATE no action;

    ALTER TABLE "notification" ADD CONSTRAINT "notification_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "notification" ADD CONSTRAINT "notification_gym_id_gym_id_fk" FOREIGN KEY ("gym_id") REFERENCES "gym"("id") ON DELETE CASCADE ON UPDATE no action;

    ALTER TABLE "activity_log" ADD CONSTRAINT "activity_log_gym_id_gym_id_fk" FOREIGN KEY ("gym_id") REFERENCES "gym"("id") ON DELETE CASCADE ON UPDATE no action;
    ALTER TABLE "activity_log" ADD CONSTRAINT "activity_log_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE no action;
EXCEPTION
    WHEN null_value_not_allowed THEN NULL;
END $$;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS "gym_owner_id_idx" ON "gym" ("owner_id");
CREATE INDEX IF NOT EXISTS "user_role_user_id_idx" ON "user_role" ("user_id");
CREATE INDEX IF NOT EXISTS "user_role_gym_id_idx" ON "user_role" ("gym_id");
CREATE INDEX IF NOT EXISTS "member_user_id_idx" ON "member" ("user_id");
CREATE INDEX IF NOT EXISTS "member_gym_id_idx" ON "member" ("gym_id");
CREATE INDEX IF NOT EXISTS "member_member_number_idx" ON "member" ("member_number");
CREATE INDEX IF NOT EXISTS "member_qr_code_idx" ON "member" ("qr_code");
CREATE INDEX IF NOT EXISTS "member_is_active_idx" ON "member" ("is_active");
CREATE INDEX IF NOT EXISTS "membership_package_gym_id_idx" ON "membership_package" ("gym_id");
CREATE INDEX IF NOT EXISTS "member_membership_member_id_idx" ON "member_membership" ("member_id");
CREATE INDEX IF NOT EXISTS "member_membership_package_id_idx" ON "member_membership" ("package_id");
CREATE INDEX IF NOT EXISTS "member_membership_status_idx" ON "member_membership" ("status");
CREATE INDEX IF NOT EXISTS "trainer_user_id_idx" ON "trainer" ("user_id");
CREATE INDEX IF NOT EXISTS "trainer_gym_id_idx" ON "trainer" ("gym_id");
CREATE INDEX IF NOT EXISTS "trainer_is_active_idx" ON "trainer" ("is_active");
CREATE INDEX IF NOT EXISTS "class_type_gym_id_idx" ON "class_type" ("gym_id");
CREATE INDEX IF NOT EXISTS "class_type_is_active_idx" ON "class_type" ("is_active");
CREATE INDEX IF NOT EXISTS "gym_class_gym_id_idx" ON "gym_class" ("gym_id");
CREATE INDEX IF NOT EXISTS "gym_class_class_type_id_idx" ON "gym_class" ("class_type_id");
CREATE INDEX IF NOT EXISTS "gym_class_trainer_id_idx" ON "gym_class" ("trainer_id");
CREATE INDEX IF NOT EXISTS "gym_class_start_time_idx" ON "gym_class" ("start_time");
CREATE INDEX IF NOT EXISTS "gym_class_status_idx" ON "gym_class" ("status");
CREATE INDEX IF NOT EXISTS "class_booking_class_id_idx" ON "class_booking" ("class_id");
CREATE INDEX IF NOT EXISTS "class_booking_member_id_idx" ON "class_booking" ("member_id");
CREATE INDEX IF NOT EXISTS "class_booking_status_idx" ON "class_booking" ("status");
CREATE INDEX IF NOT EXISTS "check_in_member_id_idx" ON "check_in" ("member_id");
CREATE INDEX IF NOT EXISTS "check_in_gym_id_idx" ON "check_in" ("gym_id");
CREATE INDEX IF NOT EXISTS "check_in_class_id_idx" ON "check_in" ("class_id");
CREATE INDEX IF NOT EXISTS "check_in_check_in_time_idx" ON "check_in" ("check_in_time");
CREATE INDEX IF NOT EXISTS "payment_gym_id_idx" ON "payment" ("gym_id");
CREATE INDEX IF NOT EXISTS "payment_member_id_idx" ON "payment" ("member_id");
CREATE INDEX IF NOT EXISTS "payment_status_idx" ON "payment" ("status");
CREATE INDEX IF NOT EXISTS "payment_type_idx" ON "payment" ("type");
CREATE INDEX IF NOT EXISTS "expense_gym_id_idx" ON "expense" ("gym_id");
CREATE INDEX IF NOT EXISTS "expense_date_idx" ON "expense" ("date");
CREATE INDEX IF NOT EXISTS "expense_category_idx" ON "expense" ("category");
CREATE INDEX IF NOT EXISTS "notification_user_id_idx" ON "notification" ("user_id");
CREATE INDEX IF NOT EXISTS "notification_gym_id_idx" ON "notification" ("gym_id");
CREATE INDEX IF NOT EXISTS "notification_is_read_idx" ON "notification" ("is_read");
CREATE INDEX IF NOT EXISTS "activity_log_gym_id_idx" ON "activity_log" ("gym_id");
CREATE INDEX IF NOT EXISTS "activity_log_user_id_idx" ON "activity_log" ("user_id");
CREATE INDEX IF NOT EXISTS "activity_log_timestamp_idx" ON "activity_log" ("timestamp");