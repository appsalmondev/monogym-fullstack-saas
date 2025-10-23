"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, DollarSign, Calendar, TrendingUp, UserPlus, Clock, AlertTriangle } from "lucide-react";
import { DashboardStats as DashboardStatsType } from "@/lib/types/gym";

interface DashboardStatsProps {
    stats: DashboardStatsType;
    isLoading?: boolean;
}

export function DashboardStats({ stats, isLoading }: DashboardStatsProps) {
    if (isLoading) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[...Array(8)].map((_, i) => (
                    <Card key={i} className="animate-pulse">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <div className="h-4 w-20 bg-gray-200 rounded"></div>
                            <div className="h-4 w-4 bg-gray-200 rounded"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="h-8 w-16 bg-gray-200 rounded mb-2"></div>
                            <div className="h-3 w-24 bg-gray-200 rounded"></div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    const statCards = [
        {
            title: "Total Members",
            value: stats.totalMembers.toLocaleString(),
            description: "Registered members",
            icon: Users,
            color: "text-blue-600",
            bgColor: "bg-blue-100",
        },
        {
            title: "Active Members",
            value: stats.activeMembers.toLocaleString(),
            description: "With active membership",
            icon: Users,
            color: "text-green-600",
            bgColor: "bg-green-100",
        },
        {
            title: "Total Revenue",
            value: `$${stats.totalRevenue.toLocaleString()}`,
            description: "All time revenue",
            icon: DollarSign,
            color: "text-purple-600",
            bgColor: "bg-purple-100",
        },
        {
            title: "Monthly Revenue",
            value: `$${stats.monthlyRevenue.toLocaleString()}`,
            description: "This month",
            icon: TrendingUp,
            color: "text-emerald-600",
            bgColor: "bg-emerald-100",
        },
        {
            title: "Today's Check-ins",
            value: stats.todayCheckIns.toLocaleString(),
            description: "Members checked in today",
            icon: Calendar,
            color: "text-orange-600",
            bgColor: "bg-orange-100",
        },
        {
            title: "Upcoming Classes",
            value: stats.upcomingClasses.toLocaleString(),
            description: "Next 7 days",
            icon: Clock,
            color: "text-cyan-600",
            bgColor: "bg-cyan-100",
        },
        {
            title: "New Signups",
            value: stats.newSignupsThisMonth.toLocaleString(),
            description: "This month",
            icon: UserPlus,
            color: "text-pink-600",
            bgColor: "bg-pink-100",
        },
        {
            title: "Memberships Expiring",
            value: stats.membershipExpiryThisMonth.toLocaleString(),
            description: "This month",
            icon: AlertTriangle,
            color: "text-red-600",
            bgColor: "bg-red-100",
        },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat, index) => {
                const Icon = stat.icon;
                return (
                    <Card key={index}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {stat.title}
                            </CardTitle>
                            <div className={`p-2 rounded-full ${stat.bgColor}`}>
                                <Icon className={`h-4 w-4 ${stat.color}`} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <p className="text-xs text-muted-foreground">
                                {stat.description}
                            </p>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}