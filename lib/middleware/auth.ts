import { NextRequest, NextResponse } from "next/server";
import { auth } from "./auth";
import { getUserRoles, checkUserPermission } from "./rbac";
import { PERMISSIONS } from "./rbac";
import { UserRole } from "@/lib/types/gym";

export interface AuthenticatedRequest extends NextRequest {
    user: {
        id: string;
        email: string;
        name: string;
    };
    userRoles: Array<{
        role: UserRole;
        gymId: string;
    }>;
}

// Middleware function for API route protection
export async function withAuth(
    handler: (req: AuthenticatedRequest, ...args: any[]) => Promise<NextResponse>,
    options?: {
        requiredPermission?: string;
        requiredRole?: UserRole;
        requireGymId?: boolean;
        allowedRoles?: UserRole[];
    }
) {
    return async (req: NextRequest, ...args: any[]): Promise<NextResponse> => {
        try {
            // Get session from Better Auth
            const session = await auth.api.getSession({
                headers: req.headers,
            });

            if (!session || !session.user) {
                return NextResponse.json(
                    { error: "Authentication required" },
                    { status: 401 }
                );
            }

            // Extract gymId from query params or body
            const gymId = req.nextUrl.searchParams.get('gymId') ||
                         (req.method !== 'GET' ? await req.json?.().then(body => body?.gymId) : null);

            // Get user roles
            const userRoles = await getUserRoles(session.user.id, gymId);

            if (!userRoles.length && options?.requiredRole !== undefined) {
                return NextResponse.json(
                    { error: "No role assigned for this gym" },
                    { status: 403 }
                );
            }

            // Check for specific gym requirement
            if (options?.requireGymId && !gymId) {
                return NextResponse.json(
                    { error: "Gym ID is required" },
                    { status: 400 }
                );
            }

            // Check for specific role requirement
            if (options?.requiredRole) {
                const hasRequiredRole = userRoles.some(r => r.role === options.requiredRole);
                if (!hasRequiredRole) {
                    return NextResponse.json(
                        { error: `Required role: ${options.requiredRole}` },
                        { status: 403 }
                    );
                }
            }

            // Check for allowed roles
            if (options?.allowedRoles && options.allowedRoles.length > 0) {
                const hasAllowedRole = userRoles.some(r =>
                    options.allowedRoles!.includes(r.role)
                );
                if (!hasAllowedRole) {
                    return NextResponse.json(
                        { error: "Insufficient role permissions" },
                        { status: 403 }
                    );
                }
            }

            // Check for specific permission requirement
            if (options?.requiredPermission) {
                const hasPermission = await checkUserPermission(
                    session.user.id,
                    options.requiredPermission,
                    gymId
                );

                if (!hasPermission) {
                    return NextResponse.json(
                        { error: `Required permission: ${options.requiredPermission}` },
                        { status: 403 }
                    );
                }
            }

            // Create authenticated request object
            const authenticatedReq = req as AuthenticatedRequest;
            authenticatedReq.user = session.user;
            authenticatedReq.userRoles = userRoles;

            // Call the original handler
            return await handler(authenticatedReq, ...args);

        } catch (error) {
            console.error("Auth middleware error:", error);
            return NextResponse.json(
                { error: "Authentication error" },
                { status: 500 }
            );
        }
    };
}

// Helper function to get current user from request
export function getCurrentUser(req: AuthenticatedRequest) {
    return req.user;
}

// Helper function to get user roles from request
export function getUserRolesFromRequest(req: AuthenticatedRequest) {
    return req.userRoles;
}

// Helper function to check if user has specific role
export function hasRole(req: AuthenticatedRequest, role: UserRole): boolean {
    return req.userRoles.some(r => r.role === role);
}

// Helper function to check if user has any of the specified roles
export function hasAnyRole(req: AuthenticatedRequest, roles: UserRole[]): boolean {
    return req.userRoles.some(r => roles.includes(r.role));
}

// Helper function to get gym ID from request
export function getGymIdFromRequest(req: AuthenticatedRequest): string | null {
    return req.nextUrl.searchParams.get('gymId');
}