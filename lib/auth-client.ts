import { createAuthClient } from "better-auth/react";
import { UserRole } from "@/lib/types/gym";

export const authClient = createAuthClient({
    baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000",
});

export const {
    signIn,
    signUp,
    signOut,
    useSession,
    getSession,
} = authClient;

// Enhanced session hook with roles
export function useAuthenticatedSession() {
    const { data: session, isLoading, error } = useSession();

    return {
        session,
        isLoading,
        error,
        user: session?.user,
        isAuthenticated: !!session?.user,
    };
}

// Role management API functions
export async function assignUserRole(
    userId: string,
    gymId: string,
    role: UserRole
): Promise<{ success: boolean; error?: string }> {
    try {
        const response = await fetch("/api/auth/roles", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                userId,
                gymId,
                role,
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            return { success: false, error: error.message || "Failed to assign role" };
        }

        return { success: true };
    } catch (error) {
        return { success: false, error: "Network error" };
    }
}

export async function removeUserRole(
    userId: string,
    gymId: string,
    role: UserRole
): Promise<{ success: boolean; error?: string }> {
    try {
        const response = await fetch(`/api/auth/roles?userId=${userId}&gymId=${gymId}&role=${role}`, {
            method: "DELETE",
        });

        if (!response.ok) {
            const error = await response.json();
            return { success: false, error: error.message || "Failed to remove role" };
        }

        return { success: true };
    } catch (error) {
        return { success: false, error: "Network error" };
    }
}

export async function getUserRoles(
    userId: string,
    gymId?: string
): Promise<{ roles: Array<{ role: UserRole; gymId: string; isActive: boolean }>; error?: string }> {
    try {
        const url = new URL("/api/auth/roles", window.location.origin);
        url.searchParams.set("userId", userId);
        if (gymId) {
            url.searchParams.set("gymId", gymId);
        }

        const response = await fetch(url.toString());

        if (!response.ok) {
            const error = await response.json();
            return { roles: [], error: error.message || "Failed to fetch roles" };
        }

        const data = await response.json();
        return { roles: data.roles };
    } catch (error) {
        return { roles: [], error: "Network error" };
    }
}

// Gym switching API functions
export async function switchGym(gymId: string): Promise<{ success: boolean; error?: string }> {
    try {
        const response = await fetch("/api/auth/switch-gym", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ gymId }),
        });

        if (!response.ok) {
            const error = await response.json();
            return { success: false, error: error.message || "Failed to switch gym" };
        }

        return { success: true };
    } catch (error) {
        return { success: false, error: "Network error" };
    }
}

// Permission checking utilities for client-side
export function hasPermissionForRole(role: UserRole, permission: string): boolean {
    // Import and use the RBAC functions
    // This is a simplified version for client-side checks
    // Server-side validation should always be used
    return true; // Placeholder - implement actual check
}

// Helper function to get user's primary role
export function getPrimaryRole(roles: Array<{ role: UserRole; gymId: string; isActive: boolean }>): UserRole | null {
    const activeRoles = roles.filter(r => r.isActive);
    if (activeRoles.length === 0) return null;

    const roleHierarchy: Record<UserRole, number> = {
        super_admin: 100,
        owner: 80,
        staff: 60,
        trainer: 40,
        member: 20,
    };

    return activeRoles.reduce((highest, current) => {
        return roleHierarchy[current.role] > roleHierarchy[highest.role] ? current : highest;
    }, activeRoles[0]).role;
}