import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware/auth";
import { db } from "@/db";
import { gym, userRole } from "@/db/schema/gym";
import { assignRoleToUser } from "@/lib/rbac";
import { GymSettingsSchema } from "@/lib/types/gym";

// GET /api/gyms - List user's accessible gyms
export const GET = withAuth(async (req) => {
    try {
        const { searchParams } = new URL(req.url);
        const includeAll = searchParams.get("includeAll") === "true";

        let gyms;

        if (includeAll && req.userRoles.some(r => r.role === "super_admin")) {
            // Super admins can see all gyms
            gyms = await db.select({
                id: gym.id,
                name: gym.name,
                description: gym.description,
                address: gym.address,
                phone: gym.phone,
                email: gym.email,
                logo: gym.logo,
                timezone: gym.timezone,
                currency: gym.currency,
                isActive: gym.isActive,
                createdAt: gym.createdAt,
            }).from(gym);
        } else {
            // Users can only see gyms they have roles in
            const userGymIds = req.userRoles.map(r => r.gymId);
            const uniqueGymIds = [...new Set(userGymIds)];

            if (uniqueGymIds.length === 0) {
                return NextResponse.json({ gyms: [] });
            }

            gyms = await db.select({
                id: gym.id,
                name: gym.name,
                description: gym.description,
                address: gym.address,
                phone: gym.phone,
                email: gym.email,
                logo: gym.logo,
                timezone: gym.timezone,
                currency: gym.currency,
                isActive: gym.isActive,
                createdAt: gym.createdAt,
            }).from(gym).where(gym.id.in(uniqueGymIds));
        }

        return NextResponse.json({ gyms });
    } catch (error) {
        console.error("Error fetching gyms:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
});

// POST /api/gyms - Create a new gym (owner or super_admin only)
export const POST = withAuth(async (req) => {
    const {
        name,
        description,
        address,
        phone,
        email,
        logo,
        timezone = "UTC",
        currency = "USD",
        settings,
    } = await req.json();

    if (!name || !address || !phone || !email) {
        return NextResponse.json(
            { error: "Name, address, phone, and email are required" },
            { status: 400 }
        );
    }

    try {
        // Validate settings
        let validatedSettings;
        if (settings) {
            const result = GymSettingsSchema.safeParse(settings);
            if (!result.success) {
                return NextResponse.json(
                    { error: "Invalid settings format", details: result.error.errors },
                    { status: 400 }
                );
            }
            validatedSettings = result.data;
        }

        // Create the gym
        const [newGym] = await db.insert(gym).values({
            name,
            description,
            address,
            phone,
            email,
            logo,
            timezone,
            currency,
            settings: validatedSettings,
            ownerId: req.user.id,
            isActive: true,
        }).returning();

        // Assign owner role to the creating user
        await assignRoleToUser(req.user.id, newGym.id, "owner", req.user.id);

        return NextResponse.json({
            success: true,
            gym: newGym,
        });
    } catch (error) {
        console.error("Error creating gym:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}, {
    allowedRoles: ["super_admin", "owner"],
});