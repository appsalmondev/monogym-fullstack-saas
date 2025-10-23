import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware/auth";
import { db } from "@/db";
import { activityLog, member, gymClass, payment } from "@/db/schema/gym";
import { eq, and, desc, sql } from "drizzle-orm";

// GET /api/dashboard/recent-activities - Get recent activities for the gym
export const GET = withAuth(async (req) => {
    try {
        const { searchParams } = new URL(req.url);
        const gymId = searchParams.get("gymId");
        const limit = parseInt(searchParams.get("limit") || "20");

        if (!gymId) {
            return NextResponse.json(
                { error: "Gym ID is required" },
                { status: 400 }
            );
        }

        // Get recent activities with additional context
        const activities = await db
            .select({
                id: activityLog.id,
                action: activityLog.action,
                entityType: activityLog.entityType,
                entityId: activityLog.entityId,
                details: activityLog.details,
                timestamp: activityLog.timestamp,
                userName: sql<string>`(SELECT name FROM "user" WHERE id = ${activityLog.userId})`,
                userImage: sql<string>`(SELECT image FROM "user" WHERE id = ${activityLog.userId})`,
                memberName: sql<string>`CASE
                    WHEN ${activityLog.entityType} = 'member'
                    THEN (SELECT ${member.firstName} || ' ' || ${member.lastName}
                          FROM ${member}
                          WHERE ${member.id} = ${activityLog.entityId})
                    WHEN ${activityLog.entityType} = 'payment'
                    THEN (SELECT ${member.firstName} || ' ' || ${member.lastName}
                          FROM ${member}
                          WHERE ${member.id} = (SELECT member_id FROM payment WHERE id = ${activityLog.entityId}))
                    ELSE NULL
                END`,
                className: sql<string>`CASE
                    WHEN ${activityLog.entityType} = 'gym_class'
                    THEN (SELECT ${gymClass.title} FROM ${gymClass} WHERE ${gymClass.id} = ${activityLog.entityId})
                    ELSE NULL
                END`,
                amount: sql<number>`CASE
                    WHEN ${activityLog.entityType} = 'payment'
                    THEN (SELECT amount FROM payment WHERE id = ${activityLog.entityId})
                    ELSE NULL
                END`,
            })
            .from(activityLog)
            .where(eq(activityLog.gymId, gymId))
            .orderBy(desc(activityLog.timestamp))
            .limit(limit);

        // Format activities for display
        const formattedActivities = activities.map(activity => ({
            id: activity.id,
            action: activity.action,
            entityType: activity.entityType,
            entityId: activity.entityId,
            details: activity.details,
            timestamp: activity.timestamp,
            user: {
                name: activity.userName || "Unknown User",
                image: activity.userImage,
            },
            context: {
                memberName: activity.memberName,
                className: activity.className,
                amount: activity.amount,
            },
        }));

        return NextResponse.json({
            activities: formattedActivities,
        });
    } catch (error) {
        console.error("Error fetching recent activities:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}, {
    allowedRoles: ["super_admin", "owner", "staff"],
    requireGymId: true,
});