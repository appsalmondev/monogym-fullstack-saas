import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware/auth";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { member, trainer } from "@/db/schema/gym";
import { eq, and } from "drizzle-orm";

// GET /api/auth/profile - Get user profile with gym-specific data
export const GET = withAuth(async (req) => {
    try {
        const { searchParams } = new URL(req.url);
        const gymId = searchParams.get("gymId");

        // Get basic user data
        const userData = await db.select({
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
            emailVerified: user.emailVerified,
            createdAt: user.createdAt,
        }).from(user).where(eq(user.id, req.user.id)).limit(1);

        if (userData.length === 0) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        let memberData = null;
        let trainerData = null;

        // If gymId is provided, fetch gym-specific data
        if (gymId) {
            // Check if user has role in this gym
            const hasGymAccess = req.userRoles.some(r => r.gymId === gymId);
            if (!hasGymAccess) {
                return NextResponse.json(
                    { error: "No access to this gym" },
                    { status: 403 }
                );
            }

            // Get member data
            const memberResult = await db.select({
                id: member.id,
                memberNumber: member.memberNumber,
                firstName: member.firstName,
                lastName: member.lastName,
                phone: member.phone,
                dateOfBirth: member.dateOfBirth,
                gender: member.gender,
                address: member.address,
                photo: member.photo,
                joinDate: member.joinDate,
                isActive: member.isActive,
            }).from(member).where(and(
                eq(member.userId, req.user.id),
                eq(member.gymId, gymId)
            )).limit(1);

            if (memberResult.length > 0) {
                memberData = memberResult[0];
            }

            // Get trainer data
            const trainerResult = await db.select({
                id: trainer.id,
                employeeId: trainer.employeeId,
                firstName: trainer.firstName,
                lastName: trainer.lastName,
                specialties: trainer.specialties,
                bio: trainer.bio,
                photo: trainer.photo,
                hourlyRate: trainer.hourlyRate,
                maxClients: trainer.maxClients,
                currentClients: trainer.currentClients,
                isActive: trainer.isActive,
            }).from(trainer).where(and(
                eq(trainer.userId, req.user.id),
                eq(trainer.gymId, gymId)
            )).limit(1);

            if (trainerResult.length > 0) {
                trainerData = trainerResult[0];
            }
        }

        return NextResponse.json({
            user: userData[0],
            member: memberData,
            trainer: trainerData,
            roles: req.userRoles,
        });
    } catch (error) {
        console.error("Error fetching user profile:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
});

// PUT /api/auth/profile - Update user profile
export const PUT = withAuth(async (req) => {
    const { name, email, image } = await req.json();

    try {
        // Update user data
        const [updatedUser] = await db.update(user)
            .set({
                name,
                email,
                image,
                updatedAt: new Date(),
            })
            .where(eq(user.id, req.user.id))
            .returning({
                id: user.id,
                name: user.name,
                email: user.email,
                image: user.image,
                emailVerified: user.emailVerified,
                createdAt: user.createdAt,
            });

        return NextResponse.json({
            success: true,
            user: updatedUser,
        });
    } catch (error) {
        console.error("Error updating user profile:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
});