import { auth } from "./auth";
import { db } from "@/db";
import { userRole, gym, member, trainer } from "@/db/schema/gym";
import { eq, and, or } from "drizzle-orm";
import { UserRole, UserRoleAssignment } from "@/lib/types/gym";

// Role hierarchy and permissions
export const ROLE_HIERARCHY: Record<UserRole, number> = {
    super_admin: 100,
    owner: 80,
    staff: 60,
    trainer: 40,
    member: 20,
};

// Permission definitions
export const PERMISSIONS = {
    // Gym management
    GYM_CREATE: "gym:create",
    GYM_READ: "gym:read",
    GYM_UPDATE: "gym:update",
    GYM_DELETE: "gym:delete",

    // Member management
    MEMBER_CREATE: "member:create",
    MEMBER_READ: "member:read",
    MEMBER_UPDATE: "member:update",
    MEMBER_DELETE: "member:delete",
    MEMBER_CHECKIN: "member:checkin",
    MEMBER_ASSIGN_MEMBERSHIP: "member:assign_membership",

    // Trainer management
    TRAINER_CREATE: "trainer:create",
    TRAINER_READ: "trainer:read",
    TRAINER_UPDATE: "trainer:update",
    TRAINER_DELETE: "trainer:delete",
    TRAINER_ASSIGN_CLASS: "trainer:assign_class",

    // Class management
    CLASS_CREATE: "class:create",
    CLASS_READ: "class:read",
    CLASS_UPDATE: "class:update",
    CLASS_DELETE: "class:delete",
    CLASS_BOOK: "class:book",
    CLASS_CANCEL: "class:cancel",

    // Payment management
    PAYMENT_CREATE: "payment:create",
    PAYMENT_READ: "payment:read",
    PAYMENT_UPDATE: "payment:update",
    PAYMENT_DELETE: "payment:delete",
    PAYMENT_REFUND: "payment:refund",

    // Reporting
    REPORT_VIEW: "report:view",
    REPORT_EXPORT: "report:export",
    ANALYTICS_VIEW: "analytics:view",

    // System administration
    USER_MANAGE: "user:manage",
    SYSTEM_CONFIGURE: "system:configure",
    AUDIT_VIEW: "audit:view",
} as const;

type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// Role permissions mapping
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
    super_admin: [
        // All permissions
        PERMISSIONS.GYM_CREATE,
        PERMISSIONS.GYM_READ,
        PERMISSIONS.GYM_UPDATE,
        PERMISSIONS.GYM_DELETE,
        PERMISSIONS.MEMBER_CREATE,
        PERMISSIONS.MEMBER_READ,
        PERMISSIONS.MEMBER_UPDATE,
        PERMISSIONS.MEMBER_DELETE,
        PERMISSIONS.MEMBER_CHECKIN,
        PERMISSIONS.MEMBER_ASSIGN_MEMBERSHIP,
        PERMISSIONS.TRAINER_CREATE,
        PERMISSIONS.TRAINER_READ,
        PERMISSIONS.TRAINER_UPDATE,
        PERMISSIONS.TRAINER_DELETE,
        PERMISSIONS.TRAINER_ASSIGN_CLASS,
        PERMISSIONS.CLASS_CREATE,
        PERMISSIONS.CLASS_READ,
        PERMISSIONS.CLASS_UPDATE,
        PERMISSIONS.CLASS_DELETE,
        PERMISSIONS.CLASS_BOOK,
        PERMISSIONS.CLASS_CANCEL,
        PERMISSIONS.PAYMENT_CREATE,
        PERMISSIONS.PAYMENT_READ,
        PERMISSIONS.PAYMENT_UPDATE,
        PERMISSIONS.PAYMENT_DELETE,
        PERMISSIONS.PAYMENT_REFUND,
        PERMISSIONS.REPORT_VIEW,
        PERMISSIONS.REPORT_EXPORT,
        PERMISSIONS.ANALYTICS_VIEW,
        PERMISSIONS.USER_MANAGE,
        PERMISSIONS.SYSTEM_CONFIGURE,
        PERMISSIONS.AUDIT_VIEW,
    ],
    owner: [
        // All permissions for their gym
        PERMISSIONS.GYM_READ,
        PERMISSIONS.GYM_UPDATE,
        PERMISSIONS.MEMBER_CREATE,
        PERMISSIONS.MEMBER_READ,
        PERMISSIONS.MEMBER_UPDATE,
        PERMISSIONS.MEMBER_DELETE,
        PERMISSIONS.MEMBER_CHECKIN,
        PERMISSIONS.MEMBER_ASSIGN_MEMBERSHIP,
        PERMISSIONS.TRAINER_CREATE,
        PERMISSIONS.TRAINER_READ,
        PERMISSIONS.TRAINER_UPDATE,
        PERMISSIONS.TRAINER_DELETE,
        PERMISSIONS.TRAINER_ASSIGN_CLASS,
        PERMISSIONS.CLASS_CREATE,
        PERMISSIONS.CLASS_READ,
        PERMISSIONS.CLASS_UPDATE,
        PERMISSIONS.CLASS_DELETE,
        PERMISSIONS.CLASS_BOOK,
        PERMISSIONS.CLASS_CANCEL,
        PERMISSIONS.PAYMENT_CREATE,
        PERMISSIONS.PAYMENT_READ,
        PERMISSIONS.PAYMENT_UPDATE,
        PERMISSIONS.PAYMENT_DELETE,
        PERMISSIONS.PAYMENT_REFUND,
        PERMISSIONS.REPORT_VIEW,
        PERMISSIONS.REPORT_EXPORT,
        PERMISSIONS.ANALYTICS_VIEW,
    ],
    staff: [
        // Limited permissions
        PERMISSIONS.GYM_READ,
        PERMISSIONS.MEMBER_READ,
        PERMISSIONS.MEMBER_UPDATE,
        PERMISSIONS.MEMBER_CHECKIN,
        PERMISSIONS.MEMBER_ASSIGN_MEMBERSHIP,
        PERMISSIONS.TRAINER_READ,
        PERMISSIONS.CLASS_READ,
        PERMISSIONS.CLASS_UPDATE,
        PERMISSIONS.CLASS_BOOK,
        PERMISSIONS.CLASS_CANCEL,
        PERMISSIONS.PAYMENT_READ,
        PERMISSIONS.PAYMENT_CREATE,
        PERMISSIONS.PAYMENT_UPDATE,
        PERMISSIONS.REPORT_VIEW,
    ],
    trainer: [
        // Trainer-specific permissions
        PERMISSIONS.GYM_READ,
        PERMISSIONS.MEMBER_READ,
        PERMISSIONS.CLASS_READ,
        PERMISSIONS.CLASS_UPDATE, // Their own classes
        PERMISSIONS.CLASS_BOOK, // For their clients
        PERMISSIONS.TRAINER_UPDATE, // Their own profile
        PERMISSIONS.REPORT_VIEW, // Their own reports
    ],
    member: [
        // Member-specific permissions
        PERMISSIONS.GYM_READ,
        PERMISSIONS.CLASS_READ,
        PERMISSIONS.CLASS_BOOK,
        PERMISSIONS.CLASS_CANCEL, // Their own bookings
        PERMISSIONS.PAYMENT_READ, // Their own payments
        PERMISSIONS.TRAINER_READ, // View trainer profiles
    ],
};

// Utility functions
export function hasPermission(userRole: UserRole, permission: Permission): boolean {
    const permissions = ROLE_PERMISSIONS[userRole] || [];
    return permissions.includes(permission);
}

export function hasAnyRole(userRoles: UserRole[], requiredRoles: UserRole[]): boolean {
    return requiredRoles.some(role => userRoles.includes(role));
}

export function hasMinimumRole(userRole: UserRole, minimumRole: UserRole): boolean {
    return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[minimumRole];
}

export function canAccessResource(userRoles: UserRole[], permission: Permission, gymId?: string): boolean {
    // Check if user has required permission in any role
    return userRoles.some(role => hasPermission(role, permission));
}

// Database-based permission checking
export async function getUserRoles(userId: string, gymId?: string): Promise<UserRoleAssignment[]> {
    const query = db.select().from(userRole)
        .where(eq(userRole.userId, userId));

    if (gymId) {
        query.where(and(
            eq(userRole.userId, userId),
            eq(userRole.gymId, gymId),
            eq(userRole.isActive, true)
        ));
    }

    return await query;
}

export async function getUserPermissionSet(userId: string, gymId?: string): Promise<Permission[]> {
    const userRoles = await getUserRoles(userId, gymId);
    const permissions = new Set<Permission>();

    for (const roleAssignment of userRoles) {
        const rolePermissions = ROLE_PERMISSIONS[roleAssignment.role] || [];
        rolePermissions.forEach(permission => permissions.add(permission));
    }

    return Array.from(permissions);
}

export async function checkUserPermission(
    userId: string,
    permission: Permission,
    gymId?: string
): Promise<boolean> {
    const permissions = await getUserPermissionSet(userId, gymId);
    return permissions.includes(permission);
}

export async function requireUserPermission(
    userId: string,
    permission: Permission,
    gymId?: string
): Promise<{ hasPermission: boolean; userRoles: UserRoleAssignment[] }> {
    const userRoles = await getUserRoles(userId, gymId);
    const hasRequiredPermission = userRoles.some(roleAssignment =>
        hasPermission(roleAssignment.role, permission)
    );

    return {
        hasPermission: hasRequiredPermission,
        userRoles,
    };
}

// Context-aware permission checking
export async function canManageMember(
    userId: string,
    targetMemberId: string,
    gymId: string
): Promise<boolean> {
    const userRoles = await getUserRoles(userId, gymId);

    // Super admin can manage anyone
    if (userRoles.some(r => r.role === "super_admin")) {
        return true;
    }

    // Owner and staff can manage members in their gym
    if (userRoles.some(r => r.role === "owner" || r.role === "staff")) {
        return true;
    }

    // Members can only manage their own profile
    if (userRoles.some(r => r.role === "member")) {
        const memberData = await db.select()
            .from(member)
            .where(and(
                eq(member.id, targetMemberId),
                eq(member.userId, userId)
            ));

        return memberData.length > 0;
    }

    return false;
}

export async function canManageClass(
    userId: string,
    classId: string,
    gymId: string
): Promise<boolean> {
    const userRoles = await getUserRoles(userId, gymId);

    // Super admin can manage any class
    if (userRoles.some(r => r.role === "super_admin")) {
        return true;
    }

    // Owner and staff can manage classes in their gym
    if (userRoles.some(r => r.role === "owner" || r.role === "staff")) {
        return true;
    }

    // Trainers can manage their own classes
    if (userRoles.some(r => r.role === "trainer")) {
        const trainerData = await db.select({ id: trainer.id })
            .from(trainer)
            .where(eq(trainer.userId, userId));

        if (trainerData.length > 0) {
            // Check if trainer is assigned to this class
            // This would require checking the gym_class table for trainerId
            return true; // Simplified for now
        }
    }

    return false;
}

export async function canViewPayments(
    userId: string,
    gymId: string,
    memberId?: string
): Promise<boolean> {
    const userRoles = await getUserRoles(userId, gymId);

    // Super admin can view all payments
    if (userRoles.some(r => r.role === "super_admin")) {
        return true;
    }

    // Owner and staff can view all payments in their gym
    if (userRoles.some(r => r.role === "owner" || r.role === "staff")) {
        return true;
    }

    // Members can only view their own payments
    if (userRoles.some(r => r.role === "member") && memberId) {
        const memberData = await db.select()
            .from(member)
            .where(and(
                eq(member.id, memberId),
                eq(member.userId, userId)
            ));

        return memberData.length > 0;
    }

    return false;
}

// Role assignment utilities
export async function assignRoleToUser(
    userId: string,
    gymId: string,
    role: UserRole,
    assignedBy: string
): Promise<void> {
    await db.insert(userRole).values({
        userId,
        gymId,
        role,
        isActive: true,
        assignedAt: new Date(),
    });
}

export async function removeRoleFromUser(
    userId: string,
    gymId: string,
    role: UserRole
): Promise<void> {
    await db.update(userRole)
        .set({ isActive: false })
        .where(and(
            eq(userRole.userId, userId),
            eq(userRole.gymId, gymId),
            eq(userRole.role, role)
        ));
}

export async function switchUserGym(
    userId: string,
    newGymId: string
): Promise<UserRoleAssignment[]> {
    return await getUserRoles(userId, newGymId);
}

// Gym ownership utilities
export async function isGymOwner(userId: string, gymId: string): Promise<boolean> {
    const roles = await getUserRoles(userId, gymId);
    return roles.some(r => r.role === "owner" || r.role === "super_admin");
}

export async function getOwnedGyms(userId: string): Promise<string[]> {
    const roles = await getUserRoles(userId);
    return roles
        .filter(r => r.role === "owner" || r.role === "super_admin")
        .map(r => r.gymId);
}