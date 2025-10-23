"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format, formatDistanceToNow } from "date-fns";
import {
    UserPlus,
    Calendar,
    DollarSign,
    Users,
    Activity,
    CreditCard,
    AlertCircle,
    CheckCircle
} from "lucide-react";

interface Activity {
    id: string;
    action: string;
    entityType: string;
    entityId: string;
    details: Record<string, any>;
    timestamp: Date;
    user: {
        name: string;
        image?: string;
    };
    context: {
        memberName?: string;
        className?: string;
        amount?: number;
    };
}

interface RecentActivitiesProps {
    activities: Activity[];
    isLoading?: boolean;
}

export function RecentActivities({ activities, isLoading }: RecentActivitiesProps) {
    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Recent Activities</CardTitle>
                    <CardDescription>Loading recent activities...</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="flex items-center gap-4 animate-pulse">
                                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                                <div className="flex-1">
                                    <div className="h-4 w-3/4 bg-gray-200 rounded mb-2"></div>
                                    <div className="h-3 w-1/2 bg-gray-200 rounded"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    const getActionIcon = (action: string, entityType: string) => {
        switch (action) {
            case "member_created":
                return <UserPlus className="h-4 w-4 text-blue-600" />;
            case "member_updated":
                return <Users className="h-4 w-4 text-green-600" />;
            case "class_booked":
            case "class_cancelled":
                return <Calendar className="h-4 w-4 text-purple-600" />;
            case "payment_received":
                return <DollarSign className="h-4 w-4 text-emerald-600" />;
            case "payment_failed":
                return <CreditCard className="h-4 w-4 text-red-600" />;
            case "check_in":
                return <Activity className="h-4 w-4 text-orange-600" />;
            case "class_created":
                return <Calendar className="h-4 w-4 text-indigo-600" />;
            default:
                return <AlertCircle className="h-4 w-4 text-gray-600" />;
        }
    };

    const getActionColor = (action: string) => {
        switch (action) {
            case "member_created":
                return "bg-blue-100 text-blue-800";
            case "member_updated":
                return "bg-green-100 text-green-800";
            case "class_booked":
                return "bg-purple-100 text-purple-800";
            case "class_cancelled":
                return "bg-red-100 text-red-800";
            case "payment_received":
                return "bg-emerald-100 text-emerald-800";
            case "payment_failed":
                return "bg-red-100 text-red-800";
            case "check_in":
                return "bg-orange-100 text-orange-800";
            case "class_created":
                return "bg-indigo-100 text-indigo-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const formatActionText = (activity: Activity) => {
        const { action, entityType, context } = activity;

        let actionText = action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

        if (entityType === "member" && context.memberName) {
            actionText = `${actionText}: ${context.memberName}`;
        }

        if (entityType === "payment" && context.amount) {
            actionText = `${actionText}: $${context.amount.toFixed(2)}`;
        }

        if (entityType === "gym_class" && context.className) {
            actionText = `${actionText}: ${context.className}`;
        }

        return actionText;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>
                    Latest activities in your gym
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                        {activities.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                No recent activities found
                            </div>
                        ) : (
                            activities.map((activity) => {
                                const Icon = getActionIcon(activity.action, activity.entityType);
                                const colorClass = getActionColor(activity.action);

                                return (
                                    <div key={activity.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                                        <div className="flex-shrink-0">
                                            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted">
                                                {Icon}
                                            </div>
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Badge variant="outline" className={colorClass}>
                                                    {activity.entityType}
                                                </Badge>
                                                <span className="text-xs text-muted-foreground">
                                                    {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                                                </span>
                                            </div>

                                            <p className="text-sm font-medium text-foreground mb-1">
                                                {formatActionText(activity)}
                                            </p>

                                            <div className="flex items-center gap-2">
                                                <Avatar className="h-6 w-6">
                                                    <AvatarImage src={activity.user.image} />
                                                    <AvatarFallback className="text-xs">
                                                        {activity.user.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="text-xs text-muted-foreground">
                                                    by {activity.user.name}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}