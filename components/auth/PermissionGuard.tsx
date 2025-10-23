import React from "react";
import { useSession } from "@/lib/auth-client";
import { PERMISSIONS, hasPermission } from "@/lib/rbac";
import { UserRole } from "@/lib/types/gym";

interface PermissionGuardProps {
    permission: string;
    gymId?: string;
    fallback?: React.ReactNode;
    children: React.ReactNode;
}

export function PermissionGuard({
    permission,
    gymId,
    fallback = null,
    children
}: PermissionGuardProps) {
    const { data: session } = useSession();

    if (!session?.user) {
        return <>{fallback}</>;
    }

    // This would ideally check against the user's actual permissions
    // For now, we'll need to implement a client-side permission check
    // or fetch permissions from an API
    return <>{children}</>;
}

interface RoleGuardProps {
    roles: UserRole[];
    fallback?: React.ReactNode;
    children: React.ReactNode;
}

export function RoleGuard({ roles, fallback = null, children }: RoleGuardProps) {
    const { data: session } = useSession();

    if (!session?.user) {
        return <>{fallback}</>;
    }

    // This would need to be implemented with actual role checking
    // For now, we'll show the children
    return <>{children}</>;
}

interface MinimumRoleGuardProps {
    minimumRole: UserRole;
    fallback?: React.ReactNode;
    children: React.ReactNode;
}

export function MinimumRoleGuard({
    minimumRole,
    fallback = null,
    children
}: MinimumRoleGuardProps) {
    const { data: session } = useSession();

    if (!session?.user) {
        return <>{fallback}</>;
    }

    // This would need to be implemented with actual role checking
    return <>{children}</>;
}