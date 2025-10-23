"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    QrCode,
    Rss,
    User,
    Camera,
    CheckCircle,
    AlertCircle,
    Clock,
    MapPin,
    Users
} from "lucide-react";
import { CheckInMethod, ClassType } from "@/lib/types/gym";

const checkInSchema = z.object({
    identifier: z.string().min(1, "Member identifier is required"),
    method: z.enum(["qr", "rfid", "manual"]),
    classId: z.string().uuid().optional(),
    device: z.string().optional(),
    location: z.string().optional(),
    notes: z.string().optional(),
});

interface CheckInData {
    success: boolean;
    checkIn?: {
        id: string;
        method: CheckInMethod;
        checkInTime: string;
        classId?: string;
    };
    member?: {
        id: string;
        memberNumber: string;
        firstName: string;
        lastName: string;
        photo?: string;
    };
    message?: string;
    error?: string;
}

interface CheckInInterfaceProps {
    gymId: string;
    onCheckInSuccess?: (data: CheckInData) => void;
    availableClasses?: Array<{
        id: string;
        title: string;
        startTime: string;
        endTime: string;
        className: string;
    }>;
}

export function CheckInInterface({
    gymId,
    onCheckInSuccess,
    availableClasses = []
}: CheckInInterfaceProps) {
    const [checkInMethod, setCheckInMethod] = useState<CheckInMethod>("manual");
    const [isLoading, setIsLoading] = useState(false);
    const [recentCheckIns, setRecentCheckIns] = useState<CheckInData[]>([]);
    const [activeTab, setActiveTab] = useState("checkin");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset,
    } = useForm({
        resolver: zodResolver(checkInSchema),
        defaultValues: {
            method: "manual",
        },
    });

    const selectedMethod = watch("method");

    const handleCheckIn = async (data: any) => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/checkins?gymId=${gymId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...data,
                    device: "Front Desk Kiosk 1",
                    location: "Main Entrance",
                }),
            });

            const result: CheckInData = await response.json();

            if (result.success) {
                setRecentCheckIns(prev => [result, ...prev.slice(0, 4)]);
                reset();
                onCheckInSuccess?.(result);
            } else {
                // Handle error
                console.error("Check-in failed:", result.error);
            }
        } catch (error) {
            console.error("Check-in error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleQRScan = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // This would normally use a QR code scanning library
        // For now, we'll just read the file as if it contained the data
        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result as string;
            try {
                const qrData = JSON.parse(result);
                if (qrData.memberNumber) {
                    setValue("identifier", qrData.memberNumber);
                    setValue("method", "qr");
                }
            } catch (error) {
                console.error("Invalid QR code data:", error);
            }
        };
        reader.readAsText(file);
    };

    const handleRFIDScan = (event: React.ChangeEvent<HTMLInputElement>) => {
        const rfidValue = event.target.value;
        if (rfidValue) {
            setValue("identifier", rfidValue);
            setValue("method", "rfid");
        }
    };

    const currentClasses = availableClasses.filter(cls => {
        const now = new Date();
        const startTime = new Date(cls.startTime);
        const endTime = new Date(cls.endTime);
        return now >= startTime && now <= endTime;
    });

    const getMethodIcon = (method: CheckInMethod) => {
        switch (method) {
            case "qr": return <QrCode className="h-5 w-5" />;
            case "rfid": return <Rss className="h-5 w-5" />;
            case "manual": return <User className="h-5 w-5" />;
        }
    };

    const getMethodLabel = (method: CheckInMethod) => {
        switch (method) {
            case "qr": return "QR Code";
            case "rfid": return "RFID Card";
            case "manual": return "Member Number";
        }
    };

    return (
        <div className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="checkin">Member Check-in</TabsTrigger>
                    <TabsTrigger value="recent">Recent Activity</TabsTrigger>
                </TabsList>

                <TabsContent value="checkin" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                                Member Check-in
                            </CardTitle>
                            <CardDescription>
                                Check in members using QR code, RFID card, or member number
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit(handleCheckIn)} className="space-y-4">
                                {/* Check-in Method Selection */}
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Check-in Method</label>
                                    <div className="grid grid-cols-3 gap-4">
                                        {(["qr", "rfid", "manual"] as CheckInMethod[]).map((method) => (
                                            <Button
                                                key={method}
                                                type="button"
                                                variant={selectedMethod === method ? "default" : "outline"}
                                                className="flex flex-col items-center gap-2 h-20"
                                                onClick={() => {
                                                    setValue("method", method);
                                                    setCheckInMethod(method);
                                                }}
                                            >
                                                {getMethodIcon(method)}
                                                <span className="text-sm">{getMethodLabel(method)}</span>
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                {/* Method-specific input */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        {selectedMethod === "qr" && "QR Code Data"}
                                        {selectedMethod === "rfid" && "RFID Card Number"}
                                        {selectedMethod === "manual" && "Member Number"}
                                    </label>

                                    {selectedMethod === "qr" && (
                                        <div className="space-y-2">
                                            <Input
                                                {...register("identifier")}
                                                placeholder="Scan QR code or enter member number"
                                                className={errors.identifier ? "border-red-500" : ""}
                                            />
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                onChange={handleQRScan}
                                                className="hidden"
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="w-full"
                                            >
                                                <Camera className="h-4 w-4 mr-2" />
                                                Scan QR Code
                                            </Button>
                                        </div>
                                    )}

                                    {selectedMethod === "rfid" && (
                                        <div className="space-y-2">
                                            <Input
                                                {...register("identifier")}
                                                placeholder="Tap RFID card or enter number"
                                                className={errors.identifier ? "border-red-500" : ""}
                                            />
                                            <Alert>
                                                <Rss className="h-4 w-4" />
                                                <AlertDescription>
                                                    Hold the RFID card near the reader. If it doesn't work, enter the card number manually.
                                                </AlertDescription>
                                            </Alert>
                                        </div>
                                    )}

                                    {selectedMethod === "manual" && (
                                        <Input
                                            {...register("identifier")}
                                            placeholder="Enter member number (e.g., MG2024010001)"
                                            className={errors.identifier ? "border-red-500" : ""}
                                        />
                                    )}

                                    {errors.identifier && (
                                        <p className="text-sm text-red-500">
                                            {errors.identifier.message}
                                        </p>
                                    )}
                                </div>

                                {/* Class Selection (if applicable) */}
                                {currentClasses.length > 0 && (
                                    <div>
                                        <label className="text-sm font-medium">Class (Optional)</label>
                                        <Select onValueChange={(value) => setValue("classId", value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select class for check-in" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {currentClasses.map((cls) => (
                                                    <SelectItem key={cls.id} value={cls.id}>
                                                        <div className="flex flex-col">
                                                            <span className="font-medium">{cls.title}</span>
                                                            <span className="text-sm text-muted-foreground">
                                                                {new Date(cls.startTime).toLocaleTimeString()} - {cls.className}
                                                            </span>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}

                                {/* Additional Notes */}
                                <div>
                                    <label className="text-sm font-medium">Notes (Optional)</label>
                                    <textarea
                                        {...register("notes")}
                                        className="w-full p-2 border rounded-md"
                                        rows={2}
                                        placeholder="Any additional notes about this check-in..."
                                    />
                                </div>

                                <Button type="submit" disabled={isLoading} className="w-full">
                                    {isLoading ? "Processing..." : "Check In Member"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Current Classes */}
                    {currentClasses.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock className="h-5 w-5" />
                                    Current Classes
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {currentClasses.map((cls) => (
                                        <div key={cls.id} className="flex items-center justify-between p-3 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-blue-100 rounded-lg">
                                                    <Users className="h-4 w-4 text-blue-600" />
                                                </div>
                                                <div>
                                                    <p className="font-medium">{cls.title}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {cls.className} • {new Date(cls.startTime).toLocaleTimeString()} - {new Date(cls.endTime).toLocaleTimeString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setValue("classId", cls.id)}
                                            >
                                                Select for Check-in
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>

                <TabsContent value="recent" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <AlertCircle className="h-5 w-5" />
                                Recent Check-ins
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {recentCheckIns.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground">
                                    No recent check-ins
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {recentCheckIns.map((checkIn, index) => (
                                        <div key={index} className="flex items-center gap-4 p-3 border rounded-lg">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                                </div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium">
                                                    {checkIn.member?.firstName} {checkIn.member?.lastName}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {new Date(checkIn.checkIn?.checkInTime || "").toLocaleString()}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="secondary">
                                                    {checkIn.checkIn?.method}
                                                </Badge>
                                                {checkIn.member?.photo && (
                                                    <img
                                                        src={checkIn.member.photo}
                                                        alt={checkIn.member.firstName}
                                                        className="w-8 h-8 rounded-full object-cover"
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}