"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import { CheckInData } from "@/lib/types/gym";
import { format, parseISO } from "date-fns";

interface CheckInChartProps {
    data: CheckInData[];
    isLoading?: boolean;
}

export function CheckInChart({ data, isLoading }: CheckInChartProps) {
    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Check-in Trends</CardTitle>
                    <CardDescription>Loading check-in data...</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px] animate-pulse bg-gray-100 rounded"></div>
                </CardContent>
            </Card>
        );
    }

    // Format data for chart
    const chartData = data.map(item => ({
        ...item,
        date: format(parseISO(item.date), "MMM dd"),
        displayDate: format(parseISO(item.date), "MMM dd, yyyy"),
    }));

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-background border rounded-lg p-3 shadow-lg">
                    <p className="font-medium">{label}</p>
                    <p className="text-blue-600">Total Check-ins: {payload[0]?.value}</p>
                    <p className="text-green-600">Unique Members: {payload[1]?.value}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Check-in Trends</CardTitle>
                <CardDescription>
                    Daily check-in patterns and unique member visits
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="date"
                                tick={{ fontSize: 12 }}
                                tickFormatter={(value) => value}
                            />
                            <YAxis
                                tick={{ fontSize: 12 }}
                                tickFormatter={(value) => value.toString()}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Bar
                                dataKey="checkIns"
                                fill="#3B82F6"
                                name="Total Check-ins"
                                radius={[8, 8, 0, 0]}
                            />
                            <Bar
                                dataKey="uniqueMembers"
                                fill="#10B981"
                                name="Unique Members"
                                radius={[8, 8, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}