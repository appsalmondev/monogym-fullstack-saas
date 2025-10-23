import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware/auth";
import { getUserRoles } from "@/lib/rbac";
import { db } from "@/db";
import { gym } from "@/db/schema/gym";
import { eq } from "drizzle-orm";

export const POST = withAuth(async (req) => {
    const { gymId } = await req.json();

    if (!gymId) {
        return NextResponse.json(
            { error: "Gym ID is required" },
            { status: 400 }
        );
    }

    try {
        // Check if gym exists
        const gymData = await db.select()
            .from(gym)
            .where(eq(gym.id, gymId))
            .limit(1);

        if (gymData.length === 0) {
            return NextResponse.json(
                { error: "Gym not found" },
                { status: 404 }
            );
        }

        if (!gymData[0].isActive) {
            return NextResponse.json(
                { error: "Gym is not active" },
                { status: 403 }
            );
        }

        // Check if user has access to this gym
        const userRoles = await getUserRoles(req.user.id, gymId);

        if (userRoles.length === 0) {
            return NextResponse.json(
                { error: "No access to this gym" },
                { status: 403 }
            );
        }

        // Return the user's roles for the switched gym
        return NextResponse.json({
            success: true,
            gym: {
                id: gymData[0].id,
                name: gymData[0].name,
                logo: gymData[0].logo,
                timezone: gymData[0].timezone,
                currency: gymData[0].currency,
            },
            userRoles: userRoles.map(role => ({
                role: role.role,
                isActive: role.isActive,
            })),
        });
    } catch (error) {
        console.error("Error switching gym:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
});