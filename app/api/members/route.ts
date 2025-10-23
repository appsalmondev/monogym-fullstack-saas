import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware/auth";
import { db } from "@/db";
import { member, user, userRole } from "@/db/schema";
import { eq, and, ilike, or, sql } from "drizzle-orm";
import { MemberSchema, CreateMemberForm } from "@/lib/types/gym";
import { nanoid } from "nanoid";
import { z } from "zod";
import QRCode from "qrcode";

// GET /api/members - List members with search and filtering
export const GET = withAuth(async (req) => {
    try {
        const { searchParams } = new URL(req.url);
        const gymId = searchParams.get("gymId");
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");
        const search = searchParams.get("search");
        const status = searchParams.get("status");
        const membershipStatus = searchParams.get("membershipStatus");

        if (!gymId) {
            return NextResponse.json(
                { error: "Gym ID is required" },
                { status: 400 }
            );
        }

        const offset = (page - 1) * limit;

        // Build query conditions
        let whereConditions = [eq(member.gymId, gymId)];

        if (search) {
            whereConditions.push(
                or(
                    ilike(member.firstName, `%${search}%`),
                    ilike(member.lastName, `%${search}%`),
                    ilike(member.memberNumber, `%${search}%`),
                    ilike(member.phone, `%${search}%`)
                )
            );
        }

        if (status) {
            whereConditions.push(eq(member.isActive, status === "active"));
        }

        // Execute query with joins
        const [membersResult, totalCountResult] = await Promise.all([
            db.select({
                id: member.id,
                memberNumber: member.memberNumber,
                firstName: member.firstName,
                lastName: member.lastName,
                phone: member.phone,
                email: user.email,
                dateOfBirth: member.dateOfBirth,
                gender: member.gender,
                joinDate: member.joinDate,
                isActive: member.isActive,
                photo: member.photo,
                qrCode: member.qrCode,
                rfidCard: member.rfidCard,
                userId: member.userId,
                user: {
                    name: user.name,
                    email: user.email,
                    image: user.image,
                },
            })
                .from(member)
                .innerJoin(user, eq(member.userId, user.id))
                .where(and(...whereConditions))
                .limit(limit)
                .offset(offset)
                .orderBy(member.lastName, member.firstName),

            db.select({ count: member.id })
                .from(member)
                .where(and(...whereConditions))
        ]);

        const total = totalCountResult[0]?.count || 0;
        const totalPages = Math.ceil(total / limit);

        return NextResponse.json({
            members: membersResult,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1,
            },
        });
    } catch (error) {
        console.error("Error fetching members:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}, {
    allowedRoles: ["super_admin", "owner", "staff", "trainer"],
    requireGymId: false,
});

// POST /api/members - Create a new member
export const POST = withAuth(async (req) => {
    try {
        const {
            firstName,
            lastName,
            email,
            phone,
            dateOfBirth,
            gender,
            address,
            emergencyContact,
            medicalInfo,
            membershipPackageId,
            autoRenew = false,
        }: CreateMemberForm = await req.json();

        const { searchParams } = new URL(req.url);
        const gymId = searchParams.get("gymId");

        if (!gymId) {
            return NextResponse.json(
                { error: "Gym ID is required" },
                { status: 400 }
            );
        }

        // Validate form data
        const formValidation = z.object({
            firstName: z.string().min(1),
            lastName: z.string().min(1),
            email: z.string().email(),
            phone: z.string().min(1),
            dateOfBirth: z.date().optional(),
            gender: z.enum(["male", "female", "other"]).optional(),
            address: z.string().optional(),
            emergencyContact: z.object({
                name: z.string(),
                phone: z.string(),
                relationship: z.string(),
            }).optional(),
            medicalInfo: z.object({
                conditions: z.array(z.string()),
                allergies: z.array(z.string()),
                medications: z.array(z.string()),
                emergencyNotes: z.string(),
            }).optional(),
            membershipPackageId: z.string().uuid(),
            autoRenew: z.boolean().default(false),
        }).safeParse({
            firstName,
            lastName,
            email,
            phone,
            dateOfBirth,
            gender,
            address,
            emergencyContact,
            medicalInfo,
            membershipPackageId,
            autoRenew,
        });

        if (!formValidation.success) {
            return NextResponse.json(
                { error: "Invalid form data", details: formValidation.error.errors },
                { status: 400 }
            );
        }

        const validatedData = formValidation.data;

        // Check if user with email already exists
        const existingUser = await db.select()
            .from(user)
            .where(eq(user.email, validatedData.email))
            .limit(1);

        let userId: string;
        let isNewUser = false;

        if (existingUser.length > 0) {
            // Check if user is already a member in this gym
            const existingMember = await db.select()
                .from(member)
                .where(and(
                    eq(member.userId, existingUser[0].id),
                    eq(member.gymId, gymId)
                ))
                .limit(1);

            if (existingMember.length > 0) {
                return NextResponse.json(
                    { error: "User is already a member in this gym" },
                    { status: 400 }
                );
            }

            userId = existingUser[0].id;
        } else {
            // Create new user account
            const [newUser] = await db.insert(user)
                .values({
                    email: validatedData.email,
                    name: `${validatedData.firstName} ${validatedData.lastName}`,
                    emailVerified: false,
                })
                .returning({ id: user.id });

            userId = newUser.id;
            isNewUser = true;
        }

        // Generate unique member number
        const memberNumber = await generateMemberNumber(gymId);

        // Generate QR code
        const qrCodeData = {
            type: "member",
            memberId: memberNumber,
            gymId,
            timestamp: new Date().toISOString(),
        };

        const qrCode = await QRCode.toDataURL(JSON.stringify(qrCodeData));

        // Create member record
        const [newMember] = await db.insert(member)
            .values({
                userId,
                gymId,
                memberNumber,
                firstName: validatedData.firstName,
                lastName: validatedData.lastName,
                dateOfBirth: validatedData.dateOfBirth,
                gender: validatedData.gender,
                phone: validatedData.phone,
                address: validatedData.address,
                emergencyContact: validatedData.emergencyContact,
                medicalInfo: validatedData.medicalInfo,
                qrCode,
                joinDate: new Date(),
                isActive: true,
            })
            .returning();

        // Assign member role to user
        await db.insert(userRole).values({
            userId,
            gymId,
            role: "member",
            isActive: true,
            assignedAt: new Date(),
        });

        // Create membership (this would be implemented with membership package logic)
        // For now, this is a placeholder

        return NextResponse.json({
            success: true,
            member: newMember,
            isNewUser,
            message: isNewUser
                ? "Member created successfully. Welcome email will be sent."
                : "Member added successfully.",
        });
    } catch (error) {
        console.error("Error creating member:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}, {
    allowedRoles: ["super_admin", "owner", "staff"],
    requireGymId: true,
});

// Helper function to generate unique member number
async function generateMemberNumber(gymId: string): Promise<string> {
    const prefix = "MG";
    const date = new Date();
    const yearMonth = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, "0")}`;

    // Find the highest sequence number for this gym and month
    const lastMember = await db.select({ memberNumber: member.memberNumber })
        .from(member)
        .where(and(
            eq(member.gymId, gymId),
            sql`member_number LIKE ${prefix + yearMonth + '%'}`
        ))
        .orderBy(member.memberNumber)
        .limit(1);

    let sequence = 1;
    if (lastMember.length > 0) {
        const lastNumber = lastMember[0].memberNumber;
        const lastSequence = parseInt(lastNumber.slice(-4));
        sequence = lastSequence + 1;
    }

    return `${prefix}${yearMonth}${sequence.toString().padStart(4, "0")}`;
}