"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    AreaChart,
    Area,
} from "recharts";
import { RevenueData } from "@/lib/types/gym";
import { format, parseISO } from "date-fns";

interface RevenueChartProps {
    data: RevenueData[];
    isLoading?: boolean;
}

export function RevenueChart({ data, isLoading }: RevenueChartProps) {
    const [chartType, setChartType] = useState<"line" | "area">("area");
    const [selectedMetric, setSelectedMetric] = useState<"total" | "breakdown">("breakdown");

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Revenue Overview</CardTitle>
                    <CardDescription>Loading revenue data...</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[400px] animate-pulse bg-gray-100 rounded"></div>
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
                    {selectedMetric === "breakdown" ? (
                        <>
                            <p className="text-blue-600">Membership: ${payload[0]?.payload.membership?.toFixed(2)}</p>
                            <p className="text-green-600">Classes: ${payload[0]?.payload.classes?.toFixed(2)}</p>
                            <p className="text-purple-600">Personal Training: ${payload[0]?.payload.personalTraining?.toFixed(2)}</p>
                            <p className="text-orange-600">Products: ${payload[0]?.payload.products?.toFixed(2)}</p>
                            <p className="font-bold text-lg">Total: ${payload[0]?.payload.revenue?.toFixed(2)}</p>
                        </>
                    ) : (
                        <p className="font-bold text-lg">Total: ${payload[0]?.value?.toFixed(2)}</p>
                    )}
                </div>
            );
        }
        return null;
    };

    const Chart = chartType === "line" ? LineChart : AreaChart;
    const DataComponent = chartType === "line" ? Line : Area;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Revenue Overview</CardTitle>
                        <CardDescription>
                            Daily revenue breakdown for the selected period
                        </CardDescription>
                    </div>
                    <div className="flex gap-2">
                        <Select value={selectedMetric} onValueChange={(value: "total" | "breakdown") => setSelectedMetric(value)}>
                            <SelectTrigger className="w-[140px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="total">Total Revenue</SelectItem>
                                <SelectItem value="breakdown">By Category</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={chartType} onValueChange={(value: "line" | "area") => setChartType(value)}>
                            <SelectTrigger className="w-[100px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="area">Area</SelectItem>
                                <SelectItem value="line">Line</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <Chart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="date"
                                tick={{ fontSize: 12 }}
                                tickFormatter={(value) => value}
                            />
                            <YAxis
                                tick={{ fontSize: 12 }}
                                tickFormatter={(value) => `$${value}`}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            {selectedMetric === "breakdown" ? (
                                <Legend />
                            ) : null}
                            {selectedMetric === "breakdown" ? (
                                <>
                                    <DataComponent
                                        type="monotone"
                                        dataKey="membership"
                                        stackId="1"
                                        stroke="#3B82F6"
                                        fill="#3B82F6"
                                        strokeWidth={2}
                                    />
                                    <DataComponent
                                        type="monotone"
                                        dataKey="classes"
                                        stackId="1"
                                        stroke="#10B981"
                                        fill="#10B981"
                                        strokeWidth={2}
                                    />
                                    <DataComponent
                                        type="monotone"
                                        dataKey="personalTraining"
                                        stackId="1"
                                        stroke="#8B5CF6"
                                        fill="#8B5CF6"
                                        strokeWidth={2}
                                    />
                                    <DataComponent
                                        type="monotone"
                                        dataKey="products"
                                        stackId="1"
                                        stroke="#F59E0B"
                                        fill="#F59E0B"
                                        strokeWidth={2}
                                    />
                                </>
                            ) : (
                                <DataComponent
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#3B82F6"
                                    fill="#3B82F6"
                                    strokeWidth={2}
                                />
                            )}
                        </Chart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}