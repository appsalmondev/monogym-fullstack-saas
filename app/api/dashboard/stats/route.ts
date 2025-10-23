import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware/auth";
import { db } from "@/db";
import {
    member,
    gymClass,
    classBooking,
    payment,
    checkIn,
    memberMembership,
    classType,
    trainer
} from "@/db/schema/gym";
import { eq, and, gte, lte, count, sum, sql, desc } from "drizzle-orm";
import {
    DashboardStats,
    RevenueData,
    CheckInData,
    ClassUtilizationData,
    MemberRetentionData
} from "@/lib/types/gym";

// GET /api/dashboard/stats - Get dashboard statistics
export const GET = withAuth(async (req) => {
    try {
        const { searchParams } = new URL(req.url);
        const gymId = searchParams.get("gymId");
        const period = searchParams.get("period") || "30"; // days

        if (!gymId) {
            return NextResponse.json(
                { error: "Gym ID is required" },
                { status: 400 }
            );
        }

        const daysAgo = parseInt(period);
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - daysAgo);
        const startOfMonth = new Date();
        startOfMonth.setDate(1);

        // Execute all queries in parallel for better performance
        const [
            totalMembersResult,
            activeMembersResult,
            totalRevenueResult,
            monthlyRevenueResult,
            todayCheckInsResult,
            upcomingClassesResult,
            newSignupsThisMonthResult,
            membershipExpiryThisMonthResult,
            revenueChartData,
            checkInChartData,
            classUtilizationData,
            memberRetentionData
        ] = await Promise.all([
            // Total members
            db.select({ count: count() })
                .from(member)
                .where(and(
                    eq(member.gymId, gymId),
                    eq(member.isActive, true)
                )),

            // Active members (with active membership)
            db.select({ count: count() })
                .from(member)
                .innerJoin(memberMembership, eq(member.id, memberMembership.memberId))
                .where(and(
                    eq(member.gymId, gymId),
                    eq(member.isActive, true),
                    eq(memberMembership.status, "active"),
                    gte(memberMembership.endDate, new Date())
                )),

            // Total revenue (all time)
            db.select({ total: sum(payment.amount) })
                .from(payment)
                .where(and(
                    eq(payment.gymId, gymId),
                    eq(payment.status, "completed")
                )),

            // Monthly revenue
            db.select({ total: sum(payment.amount) })
                .from(payment)
                .where(and(
                    eq(payment.gymId, gymId),
                    eq(payment.status, "completed"),
                    gte(payment.createdAt, startOfMonth)
                )),

            // Today's check-ins
            db.select({ count: count() })
                .from(checkIn)
                .where(and(
                    eq(checkIn.gymId, gymId),
                    gte(checkIn.checkInTime, new Date(new Date().setHours(0, 0, 0, 0)))
                )),

            // Upcoming classes (next 7 days)
            db.select({ count: count() })
                .from(gymClass)
                .where(and(
                    eq(gymClass.gymId, gymId),
                    eq(gymClass.status, "scheduled"),
                    gte(gymClass.startTime, new Date()),
                    lte(gymClass.startTime, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))
                )),

            // New signups this month
            db.select({ count: count() })
                .from(member)
                .where(and(
                    eq(member.gymId, gymId),
                    gte(member.joinDate, startOfMonth)
                )),

            // Memberships expiring this month
            db.select({ count: count() })
                .from(memberMembership)
                .where(and(
                    eq(memberMembership.status, "active"),
                    lte(memberMembership.endDate, new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0)),
                    gte(memberMembership.endDate, startOfMonth)
                )),

            // Revenue chart data for the period
            db.select({
                date: sql<string>`DATE(${payment.createdAt})`,
                revenue: sum(payment.amount).mapWith(Number),
                membership: sum(sql`CASE WHEN ${payment.type} = 'membership' THEN ${payment.amount} ELSE 0 END`).mapWith(Number),
                classes: sum(sql`CASE WHEN ${payment.type} = 'class_fee' THEN ${payment.amount} ELSE 0 END`).mapWith(Number),
                personalTraining: sum(sql`CASE WHEN ${payment.type} = 'personal_training' THEN ${payment.amount} ELSE 0 END`).mapWith(Number),
                products: sum(sql`CASE WHEN ${payment.type} = 'product' THEN ${payment.amount} ELSE 0 END`).mapWith(Number),
            })
                .from(payment)
                .where(and(
                    eq(payment.gymId, gymId),
                    eq(payment.status, "completed"),
                    gte(payment.createdAt, startDate)
                ))
                .groupBy(sql`DATE(${payment.createdAt})`)
                .orderBy(sql`DATE(${payment.createdAt})`),

            // Check-in chart data for the period
            db.select({
                date: sql<string>`DATE(${checkIn.checkInTime})`,
                checkIns: count(),
                uniqueMembers: count(sql`DISTINCT ${checkIn.memberId}`),
            })
                .from(checkIn)
                .where(and(
                    eq(checkIn.gymId, gymId),
                    gte(checkIn.checkInTime, startDate)
                ))
                .groupBy(sql`DATE(${checkIn.checkInTime})`)
                .orderBy(sql`DATE(${checkIn.checkInTime})`),

            // Class utilization data
            db.select({
                className: classType.name,
                totalClasses: count(gymClass.id),
                averageAttendance: sql<number>`AVG(${gymClass.bookedCount})`.mapWith(Number),
                utilizationRate: sql<number>`(AVG(${gymClass.bookedCount})::decimal / ${classType.maxCapacity} * 100)`.mapWith(Number),
                revenue: sum(sql`COALESCE(${gymClass.price}, 0) * ${gymClass.bookedCount}`).mapWith(Number),
            })
                .from(gymClass)
                .innerJoin(classType, eq(gymClass.classTypeId, classType.id))
                .where(and(
                    eq(gymClass.gymId, gymId),
                    eq(gymClass.status, "completed"),
                    gte(gymClass.endTime, startDate)
                ))
                .groupBy(classType.name, classType.maxCapacity)
                .orderBy(desc(sql`AVG(${gymClass.bookedCount})`)),

            // Member retention data (last 6 months)
            db.select({
                month: sql<string>`TO_CHAR(DATE_TRUNC('month', ${member.joinDate}), 'YYYY-MM')`,
                newMembers: count(sql`DISTINCT ${member.id}`).filter(sql`${member.joinDate} >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '5 months')`),
            })
                .from(member)
                .where(and(
                    eq(member.gymId, gymId),
                    gte(member.joinDate, new Date(new Date().setMonth(new Date().getMonth() - 5)))
                ))
                .groupBy(sql`DATE_TRUNC('month', ${member.joinDate})`)
                .orderBy(sql`DATE_TRUNC('month', ${member.joinDate})`)
        ]);

        // Calculate basic stats
        const stats: DashboardStats = {
            totalMembers: totalMembersResult[0]?.count || 0,
            activeMembers: activeMembersResult[0]?.count || 0,
            totalRevenue: Number(totalRevenueResult[0]?.total || 0),
            monthlyRevenue: Number(monthlyRevenueResult[0]?.total || 0),
            todayCheckIns: todayCheckInsResult[0]?.count || 0,
            upcomingClasses: upcomingClassesResult[0]?.count || 0,
            newSignupsThisMonth: newSignupsThisMonthResult[0]?.count || 0,
            membershipExpiryThisMonth: membershipExpiryThisMonthResult[0]?.count || 0,
        };

        // Format chart data
        const revenueChartDataFormatted: RevenueData[] = revenueChartData.map(item => ({
            date: item.date,
            revenue: item.revenue || 0,
            membership: item.membership || 0,
            classes: item.classes || 0,
            personalTraining: item.personalTraining || 0,
            products: item.products || 0,
        }));

        const checkInChartDataFormatted: CheckInData[] = checkInChartData.map(item => ({
            date: item.date,
            checkIns: item.checkIns,
            uniqueMembers: item.uniqueMembers,
            peakHour: "12:00", // This would require more complex query to calculate
        }));

        const classUtilizationDataFormatted: ClassUtilizationData[] = classUtilizationData.map(item => ({
            className: item.className,
            totalClasses: item.totalClasses,
            averageAttendance: item.averageAttendance || 0,
            utilizationRate: item.utilizationRate || 0,
            revenue: item.revenue || 0,
        }));

        return NextResponse.json({
            stats,
            charts: {
                revenue: revenueChartDataFormatted,
                checkIns: checkInChartDataFormatted,
                classUtilization: classUtilizationDataFormatted,
                memberRetention: memberRetentionData,
            },
            lastUpdated: new Date().toISOString(),
        });
    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}, {
    allowedRoles: ["super_admin", "owner", "staff"],
    requireGymId: true,
});