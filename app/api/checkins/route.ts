import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware/auth";
import { db } from "@/db";
import { checkIn, member, memberMembership, gymClass, classBooking } from "@/db/schema/gym";
import { eq, and, or, ilike, sql } from "drizzle-orm";
import { CheckInMethod, CheckInMethodSchema } from "@/lib/types/gym";
import { z } from "zod";

// GET /api/checkins - Get check-in history with search and filtering
export const GET = withAuth(async (req) => {
    try {
        const { searchParams } = new URL(req.url);
        const gymId = searchParams.get("gymId");
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");
        const search = searchParams.get("search");
        const method = searchParams.get("method");
        const dateFrom = searchParams.get("dateFrom");
        const dateTo = searchParams.get("dateTo");

        if (!gymId) {
            return NextResponse.json(
                { error: "Gym ID is required" },
                { status: 400 }
            );
        }

        const offset = (page - 1) * limit;

        // Build query conditions
        let whereConditions = [eq(checkIn.gymId, gymId)];

        if (search) {
            whereConditions.push(
                or(
                    ilike(member.firstName, `%${search}%`),
                    ilike(member.lastName, `%${search}%`),
                    ilike(member.memberNumber, `%${search}%`),
                    ilike(gymClass.title, `%${search}%`)
                )
            );
        }

        if (method) {
            whereConditions.push(eq(checkIn.method, method as CheckInMethod));
        }

        if (dateFrom) {
            whereConditions.push(
                sql`${checkIn.checkInTime} >= ${new Date(dateFrom)}`
            );
        }

        if (dateTo) {
            const endDate = new Date(dateTo);
            endDate.setHours(23, 59, 59, 999);
            whereConditions.push(
                sql`${checkIn.checkInTime} <= ${endDate}`
            );
        }

        // Execute query with joins
        const [checkInsResult, totalCountResult] = await Promise.all([
            db.select({
                id: checkIn.id,
                memberId: checkIn.memberId,
                member: {
                    id: member.id,
                    memberNumber: member.memberNumber,
                    firstName: member.firstName,
                    lastName: member.lastName,
                    phone: member.phone,
                    photo: member.photo,
                },
                classId: checkIn.classId,
                class: gymClass.title,
                method: checkIn.method,
                checkInTime: checkIn.checkInTime,
                checkOutTime: checkIn.checkOutTime,
                device: checkIn.device,
                location: checkIn.location,
                notes: checkIn.notes,
                synced: checkIn.synced,
            })
                .from(checkIn)
                .leftJoin(member, eq(checkIn.memberId, member.id))
                .leftJoin(gymClass, eq(checkIn.classId, gymClass.id))
                .where(and(...whereConditions))
                .limit(limit)
                .offset(offset)
                .orderBy(checkIn.checkInTime),

            db.select({ count: checkIn.id })
                .from(checkIn)
                .where(and(...whereConditions))
        ]);

        const total = totalCountResult[0]?.count || 0;
        const totalPages = Math.ceil(total / limit);

        return NextResponse.json({
            checkIns: checkInsResult,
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
        console.error("Error fetching check-ins:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}, {
    allowedRoles: ["super_admin", "owner", "staff", "trainer"],
    requireGymId: false,
});

// POST /api/checkins - Perform member check-in
export const POST = withAuth(async (req) => {
    try {
        const {
            identifier, // Can be memberNumber, QR code data, or RFID card number
            method,
            classId,
            device,
            location,
            notes,
        } = await req.json();

        const { searchParams } = new URL(req.url);
        const gymId = searchParams.get("gymId");

        if (!gymId) {
            return NextResponse.json(
                { error: "Gym ID is required" },
                { status: 400 }
            );
        }

        // Validate input
        const validation = z.object({
            identifier: z.string().min(1),
            method: CheckInMethodSchema,
            classId: z.string().uuid().optional(),
            device: z.string().optional(),
            location: z.string().optional(),
            notes: z.string().optional(),
        }).safeParse({
            identifier,
            method,
            classId,
            device,
            location,
            notes,
        });

        if (!validation.success) {
            return NextResponse.json(
                { error: "Invalid input data", details: validation.error.errors },
                { status: 400 }
            );
        }

        const validatedData = validation.data;

        // Find member by identifier
        let memberData;

        if (method === "qr") {
            // Parse QR code data
            try {
                const qrData = JSON.parse(validatedData.identifier);
                if (qrData.type === "member" && qrData.memberNumber) {
                    const members = await db.select()
                        .from(member)
                        .where(and(
                            eq(member.memberNumber, qrData.memberNumber),
                            eq(member.gymId, gymId),
                            eq(member.isActive, true)
                        ))
                        .limit(1);
                    memberData = members[0];
                } else {
                    return NextResponse.json(
                        { error: "Invalid QR code format" },
                        { status: 400 }
                    );
                }
            } catch (error) {
                return NextResponse.json(
                    { error: "Invalid QR code data" },
                    { status: 400 }
                );
            }
        } else if (method === "rfid") {
            // Find by RFID card
            const members = await db.select()
                .from(member)
                .where(and(
                    eq(member.rfidCard, validatedData.identifier),
                    eq(member.gymId, gymId),
                    eq(member.isActive, true)
                ))
                .limit(1);
            memberData = members[0];
        } else {
            // Find by member number (manual entry)
            const members = await db.select()
                .from(member)
                .where(and(
                    eq(member.memberNumber, validatedData.identifier),
                    eq(member.gymId, gymId),
                    eq(member.isActive, true)
                ))
                .limit(1);
            memberData = members[0];
        }

        if (!memberData) {
            return NextResponse.json(
                { error: "Member not found or inactive" },
                { status: 404 }
            );
        }

        // Check if member has active membership
        const activeMembership = await db.select()
            .from(memberMembership)
            .where(and(
                eq(memberMembership.memberId, memberData.id),
                eq(memberMembership.status, "active"),
                sql`${memberMembership.endDate} >= NOW() OR ${memberMembership.endDate} IS NULL`
            ))
            .limit(1);

        if (activeMembership.length === 0) {
            return NextResponse.json(
                { error: "Member has no active membership" },
                { status: 403 }
            );
        }

        // Check if checking in for a specific class
        if (validatedData.classId) {
            // Verify class exists and is scheduled for today
            const classData = await db.select()
                .from(gymClass)
                .where(and(
                    eq(gymClass.id, validatedData.classId),
                    eq(gymClass.gymId, gymId),
                    sql`${gymClass.startTime} <= NOW()`,
                    sql`${gymClass.endTime} >= NOW()`
                ))
                .limit(1);

            if (classData.length === 0) {
                return NextResponse.json(
                    { error: "Class not found or not currently active" },
                    { status: 404 }
                );
            }

            // Check if member is booked for this class
            const booking = await db.select()
                .from(classBooking)
                .where(and(
                    eq(classBooking.classId, validatedData.classId),
                    eq(classBooking.memberId, memberData.id),
                    eq(classBooking.status, "confirmed")
                ))
                .limit(1);

            if (booking.length === 0) {
                return NextResponse.json(
                    { error: "Member is not booked for this class" },
                    { status: 403 }
                );
            }

            // Update booking with check-in time
            await db.update(classBooking)
                .set({
                    checkedInAt: new Date(),
                    updatedAt: new Date(),
                })
                .where(and(
                    eq(classBooking.classId, validatedData.classId),
                    eq(classBooking.memberId, memberData.id)
                ));
        }

        // Check for duplicate check-in (same day, same method for general check-in)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (!validatedData.classId) {
            const existingCheckIn = await db.select()
                .from(checkIn)
                .where(and(
                    eq(checkIn.memberId, memberData.id),
                    eq(checkIn.gymId, gymId),
                    sql`${checkIn.checkInTime} >= ${today}`,
                    sql`${checkIn.checkInTime} < ${tomorrow}`,
                    eq(checkIn.method, validatedData.method),
                    sql`${checkIn.classId} IS NULL`
                ))
                .limit(1);

            if (existingCheckIn.length > 0) {
                return NextResponse.json(
                    { error: "Member already checked in today with this method" },
                    { status: 409 }
                );
            }
        }

        // Create check-in record
        const [newCheckIn] = await db.insert(checkIn)
            .values({
                memberId: memberData.id,
                gymId,
                classId: validatedData.classId,
                method: validatedData.method,
                checkInTime: new Date(),
                device: validatedData.device,
                location: validatedData.location,
                notes: validatedData.notes,
                synced: true,
            })
            .returning();

        return NextResponse.json({
            success: true,
            checkIn: newCheckIn,
            member: {
                id: memberData.id,
                memberNumber: memberData.memberNumber,
                firstName: memberData.firstName,
                lastName: memberData.lastName,
                photo: memberData.photo,
            },
            message: `${memberData.firstName} ${memberData.lastName} checked in successfully`,
        });
    } catch (error) {
        console.error("Error creating check-in:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}, {
    allowedRoles: ["super_admin", "owner", "staff", "trainer"],
    requireGymId: true,
});

// PUT /api/checkins/:id/checkout - Perform check-out
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { searchParams } = new URL(req.url);
        const gymId = searchParams.get("gymId");

        if (!gymId) {
            return NextResponse.json(
                { error: "Gym ID is required" },
                { status: 400 }
            );
        }

        const checkInId = params.id;

        // Find the check-in record
        const checkInData = await db.select()
            .from(checkIn)
            .where(and(
                eq(checkIn.id, checkInId),
                eq(checkIn.gymId, gymId),
                sql`${checkIn.checkOutTime} IS NULL`
            ))
            .limit(1);

        if (checkInData.length === 0) {
            return NextResponse.json(
                { error: "Check-in not found or already checked out" },
                { status: 404 }
            );
        }

        // Update with check-out time
        const [updatedCheckIn] = await db.update(checkIn)
            .set({
                checkOutTime: new Date(),
            })
            .where(and(
                eq(checkIn.id, checkInId),
                eq(checkIn.gymId, gymId)
            ))
            .returning();

        return NextResponse.json({
            success: true,
            checkIn: updatedCheckIn,
            message: "Check-out successful",
        });
    } catch (error) {
        console.error("Error updating check-out:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}