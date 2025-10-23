import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware/auth";
import { assignRoleToUser, removeRoleFromUser, getUserRoles as getDBUserRoles } from "@/lib/rbac";
import { db } from "@/db";
import { userRole } from "@/db/schema/gym";
import { eq, and } from "drizzle-orm";
import { UserRole } from "@/lib/types/gym";

// GET /api/auth/roles - Get user roles
export const GET = withAuth(async (req) => {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const gymId = searchParams.get("gymId");

    if (!userId) {
        return NextResponse.json(
            { error: "User ID is required" },
            { status: 400 }
        );
    }

    try {
        // Users can only view their own roles unless they have permission
        if (userId !== req.user.id) {
            // Check if user has permission to view other users' roles
            const hasPermission = req.userRoles.some(role =>
                role.role === "super_admin" || role.role === "owner" || role.role === "staff"
            );

            if (!hasPermission) {
                return NextResponse.json(
                    { error: "Insufficient permissions to view roles" },
                    { status: 403 }
                );
            }
        }

        const roles = await getDBUserRoles(userId, gymId);

        return NextResponse.json({ roles });
    } catch (error) {
        console.error("Error fetching user roles:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}, {
    allowedRoles: ["super_admin", "owner", "staff"],
    requireGymId: false,
});

// POST /api/auth/roles - Assign role to user
export const POST = withAuth(async (req) => {
    const { userId, gymId, role } = await req.json();

    if (!userId || !gymId || !role) {
        return NextResponse.json(
            { error: "User ID, gym ID, and role are required" },
            { status: 400 }
        );
    }

    if (!Object.values(UserRole).includes(role)) {
        return NextResponse.json(
            { error: "Invalid role" },
            { status: 400 }
        );
    }

    try {
        // Check if user has permission to assign this role
        const userRoleLevel = req.userRoles.find(r => r.gymId === gymId)?.role;

        if (!userRoleLevel) {
            return NextResponse.json(
                { error: "No role in this gym" },
                { status: 403 }
            );
        }

        // Super admin can assign any role
        if (userRoleLevel !== "super_admin") {
            // Owners can assign staff, trainer, member roles
            if (userRoleLevel === "owner" && ["super_admin", "owner"].includes(role)) {
                return NextResponse.json(
                    { error: "Cannot assign this role" },
                    { status: 403 }
                );
            }

            // Staff can only assign member role
            if (userRoleLevel === "staff" && role !== "member") {
                return NextResponse.json(
                    { error: "Can only assign member role" },
                    { status: 403 }
                );
            }
        }

        // Assign the role
        await assignRoleToUser(userId, gymId, role, req.user.id);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error assigning role:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}, {
    allowedRoles: ["super_admin", "owner", "staff"],
    requireGymId: true,
});

// DELETE /api/auth/roles - Remove role from user
export const DELETE = withAuth(async (req) => {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const gymId = searchParams.get("gymId");
    const role = searchParams.get("role") as UserRole;

    if (!userId || !gymId || !role) {
        return NextResponse.json(
            { error: "User ID, gym ID, and role are required" },
            { status: 400 }
        );
    }

    try {
        // Check if user has permission to remove this role
        const userRoleLevel = req.userRoles.find(r => r.gymId === gymId)?.role;

        if (!userRoleLevel) {
            return NextResponse.json(
                { error: "No role in this gym" },
                { status: 403 }
            );
        }

        // Super admin can remove any role
        if (userRoleLevel !== "super_admin") {
            // Owners cannot remove super admin or other owners
            if (userRoleLevel === "owner" && ["super_admin", "owner"].includes(role)) {
                return NextResponse.json(
                    { error: "Cannot remove this role" },
                    { status: 403 }
                );
            }

            // Staff can only remove member role
            if (userRoleLevel === "staff" && role !== "member") {
                return NextResponse.json(
                    { error: "Can only remove member role" },
                    { status: 403 }
                );
            }
        }

        // Remove the role
        await removeRoleFromUser(userId, gymId, role);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error removing role:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}, {
    allowedRoles: ["super_admin", "owner", "staff"],
    requireGymId: true,
});