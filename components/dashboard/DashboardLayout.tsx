"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { RefreshCw, Download, Calendar } from "lucide-react";
import { useAuthenticatedSession } from "@/lib/auth-client";
import { DashboardStats } from "@/lib/types/gym";

import { DashboardStats as DashboardStatsComponent } from "./DashboardStats";
import { RevenueChart } from "./RevenueChart";
import { CheckInChart } from "./CheckInChart";
import { ClassUtilizationChart } from "./ClassUtilizationChart";
import { RecentActivities } from "./RecentActivities";

interface DashboardData {
    stats: DashboardStats;
    charts: {
        revenue: Array<{
            date: string;
            revenue: number;
            membership: number;
            classes: number;
            personalTraining: number;
            products: number;
        }>;
        checkIns: Array<{
            date: string;
            checkIns: number;
            uniqueMembers: number;
            peakHour: string;
        }>;
        classUtilization: Array<{
            className: string;
            totalClasses: number;
            averageAttendance: number;
            utilizationRate: number;
            revenue: number;
        }>;
        memberRetention: any[];
    };
    lastUpdated: string;
}

interface DashboardLayoutProps {
    gymId: string;
}

export function DashboardLayout({ gymId }: DashboardLayoutProps) {
    const { user } = useAuthenticatedSession();
    const [data, setData] = useState<DashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedPeriod, setSelectedPeriod] = useState("30"); // days

    const fetchDashboardData = async () => {
        try {
            setIsLoading(true);
            setError(null);

            const response = await fetch(`/api/dashboard/stats?gymId=${gymId}&period=${selectedPeriod}`);

            if (!response.ok) {
                throw new Error(`Failed to fetch dashboard data: ${response.statusText}`);
            }

            const dashboardData = await response.json();
            setData(dashboardData);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load dashboard data");
            console.error("Dashboard fetch error:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (gymId) {
            fetchDashboardData();
        }
    }, [gymId, selectedPeriod]);

    const handleExportData = async () => {
        try {
            const response = await fetch(`/api/dashboard/export?gymId=${gymId}&period=${selectedPeriod}`);

            if (!response.ok) {
                throw new Error("Failed to export data");
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = `dashboard-export-${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Export error:", err);
        }
    };

    if (error) {
        return (
            <div className="space-y-6">
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center space-y-4">
                            <div className="text-2xl font-semibold text-red-600">
                                Error Loading Dashboard
                            </div>
                            <p className="text-muted-foreground">
                                {error}
                            </p>
                            <Button onClick={fetchDashboardData} variant="outline">
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Try Again
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground">
                        Welcome back, {user?.name}. Here's what's happening in your gym today.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <select
                        value={selectedPeriod}
                        onChange={(e) => setSelectedPeriod(e.target.value)}
                        className="px-3 py-2 border rounded-md text-sm"
                    >
                        <option value="7">Last 7 days</option>
                        <option value="30">Last 30 days</option>
                        <option value="90">Last 90 days</option>
                    </select>
                    <Button onClick={fetchDashboardData} variant="outline" size="sm">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                    </Button>
                    <Button onClick={handleExportData} variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                    </Button>
                </div>
            </div>

            {/* Last Updated */}
            {data && (
                <div className="text-sm text-muted-foreground">
                    Last updated: {new Date(data.lastUpdated).toLocaleString()}
                </div>
            )}

            {/* Main Stats Grid */}
            {data && <DashboardStatsComponent stats={data.stats} isLoading={isLoading} />}

            {/* Charts Section */}
            <Tabs defaultValue="revenue" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="revenue">Revenue</TabsTrigger>
                    <TabsTrigger value="checkins">Check-ins</TabsTrigger>
                    <TabsTrigger value="classes">Classes</TabsTrigger>
                    <TabsTrigger value="activities">Recent Activities</TabsTrigger>
                </TabsList>

                <TabsContent value="revenue" className="space-y-4">
                    <RevenueChart data={data?.charts?.revenue || []} isLoading={isLoading} />
                </TabsContent>

                <TabsContent value="checkins" className="space-y-4">
                    <CheckInChart data={data?.charts?.checkIns || []} isLoading={isLoading} />
                </TabsContent>

                <TabsContent value="classes" className="space-y-4">
                    <ClassUtilizationChart data={data?.charts?.classUtilization || []} isLoading={isLoading} />
                </TabsContent>

                <TabsContent value="activities" className="space-y-4">
                    <RecentActivities
                        activities={[]} // This would come from a separate API call
                        isLoading={isLoading}
                    />
                </TabsContent>
            </Tabs>

            {/* Quick Actions */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <Button variant="outline" className="w-full justify-start" size="sm">
                            <Calendar className="h-4 w-4 mr-2" />
                            Schedule Class
                        </Button>
                        <Button variant="outline" className="w-full justify-start" size="sm">
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Check In Member
                        </Button>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg">Today's Schedule</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-2">
                            {data?.stats?.upcomingClasses || 0} classes scheduled today
                        </p>
                        <Button variant="outline" size="sm" className="w-full">
                            View Schedule
                        </Button>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg">Recent Signups</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-green-600">
                            {data?.stats?.newSignupsThisMonth || 0}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            New members this month
                        </p>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg">Alerts</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm space-y-1">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                <span>{data?.stats?.membershipExpiryThisMonth || 0} memberships expiring this month</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}