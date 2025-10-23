"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ClassUtilizationData } from "@/lib/types/gym";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface ClassUtilizationChartProps {
    data: ClassUtilizationData[];
    isLoading?: boolean;
}

export function ClassUtilizationChart({ data, isLoading }: ClassUtilizationChartProps) {
    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Class Performance</CardTitle>
                    <CardDescription>Loading class performance data...</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[400px] animate-pulse bg-gray-100 rounded"></div>
                </CardContent>
            </Card>
        );
    }

    const getUtilizationColor = (rate: number) => {
        if (rate >= 80) return "bg-green-500";
        if (rate >= 60) return "bg-yellow-500";
        return "bg-red-500";
    };

    const getUtilizationBadge = (rate: number) => {
        if (rate >= 80) {
            return { variant: "default", label: "Excellent", color: "text-green-600" };
        }
        if (rate >= 60) {
            return { variant: "secondary", label: "Good", color: "text-yellow-600" };
        }
        return { variant: "destructive", label: "Low", color: "text-red-600" };
    };

    const getTrendIcon = (rate: number) => {
        if (rate >= 80) return <TrendingUp className="h-4 w-4 text-green-600" />;
        if (rate >= 60) return <Minus className="h-4 w-4 text-yellow-600" />;
        return <TrendingDown className="h-4 w-4 text-red-600" />;
    };

    // Sort by utilization rate descending
    const sortedData = [...data].sort((a, b) => b.utilizationRate - a.utilizationRate);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Class Performance</CardTitle>
                <CardDescription>
                    Utilization rates and revenue by class type
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Class Type</TableHead>
                                <TableHead className="text-center">Classes</TableHead>
                                <TableHead className="text-center">Avg Attendance</TableHead>
                                <TableHead className="text-center">Utilization</TableHead>
                                <TableHead className="text-right">Revenue</TableHead>
                                <TableHead className="text-center">Performance</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedData.map((item, index) => {
                                const badge = getUtilizationBadge(item.utilizationRate);
                                return (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">
                                            {item.className}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {item.totalClasses}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {item.averageAttendance.toFixed(1)}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <div className="w-16">
                                                    <Progress
                                                        value={item.utilizationRate}
                                                        className="h-2"
                                                    />
                                                </div>
                                                <span className="text-sm font-medium">
                                                    {item.utilizationRate.toFixed(1)}%
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-medium">
                                            ${item.revenue.toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                {getTrendIcon(item.utilizationRate)}
                                                <Badge variant={badge.variant} className="text-xs">
                                                    {badge.label}
                                                </Badge>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>

                    {data.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                            No class data available for the selected period
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}