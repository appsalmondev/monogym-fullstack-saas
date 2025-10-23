"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Phone, Mail, Calendar, User, MapPin, Heart, AlertCircle } from "lucide-react";
import { CreateMemberForm, Gender, EmergencyContact, MedicalInfo } from "@/lib/types/gym";

const memberSchema = z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Valid email is required"),
    phone: z.string().min(1, "Phone number is required"),
    dateOfBirth: z.string().optional(),
    gender: z.enum(["male", "female", "other"]).optional(),
    address: z.string().optional(),
    emergencyContact: z.object({
        name: z.string(),
        phone: z.string(),
        relationship: z.string(),
    }).optional(),
    medicalInfo: z.object({
        conditions: z.array(z.string()),
        allergies: z.array(z.string()),
        medications: z.array(z.string()),
        emergencyNotes: z.string(),
    }).optional(),
    membershipPackageId: z.string().uuid("Valid membership package is required"),
    autoRenew: z.boolean().default(false),
});

interface MemberRegistrationFormProps {
    onSubmit: (data: CreateMemberForm) => Promise<void>;
    isLoading?: boolean;
    availableMembershipPackages?: Array<{
        id: string;
        name: string;
        type: string;
        price: number;
        durationMonths?: number;
    }>;
}

export function MemberRegistrationForm({
    onSubmit,
    isLoading = false,
    availableMembershipPackages = []
}: MemberRegistrationFormProps) {
    const [activeTab, setActiveTab] = useState("personal");
    const [medicalConditions, setMedicalConditions] = useState<string[]>([]);
    const [medicalAllergies, setMedicalAllergies] = useState<string[]>([]);
    const [medicalMedications, setMedicalMedications] = useState<string[]>([]);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset,
    } = useForm<CreateMemberForm>({
        resolver: zodResolver(memberSchema),
        defaultValues: {
            autoRenew: false,
            medicalInfo: {
                conditions: [],
                allergies: [],
                medications: [],
                emergencyNotes: "",
            },
        },
    });

    const handleMedicalConditionToggle = (condition: string) => {
        const updated = medicalConditions.includes(condition)
            ? medicalConditions.filter(c => c !== condition)
            : [...medicalConditions, condition];
        setMedicalConditions(updated);
        setValue("medicalInfo.conditions", updated);
    };

    const handleAllergyToggle = (allergy: string) => {
        const updated = medicalAllergies.includes(allergy)
            ? medicalAllergies.filter(a => a !== allergy)
            : [...medicalAllergies, allergy];
        setMedicalAllergies(updated);
        setValue("medicalInfo.allergies", updated);
    };

    const handleMedicationToggle = (medication: string) => {
        const updated = medicalMedications.includes(medication)
            ? medicalMedications.filter(m => m !== medication)
            : [...medicalMedications, medication];
        setMedicalMedications(updated);
        setValue("medicalInfo.medications", updated);
    };

    const onFormSubmit = async (data: CreateMemberForm) => {
        await onSubmit(data);
        reset();
    };

    const commonMedicalConditions = [
        "Diabetes", "Hypertension", "Heart Disease", "Asthma", "Arthritis",
        "Back Problems", "Knee Problems", "Shoulder Problems", "Epilepsy", "Pregnancy"
    ];

    const commonAllergies = [
        "Peanuts", "Tree Nuts", "Shellfish", "Dairy", "Eggs", "Gluten", "Latex"
    ];

    return (
        <Card className="w-full max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    New Member Registration
                </CardTitle>
                <CardDescription>
                    Register a new member for your gym. All required fields must be completed.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="personal">Personal Info</TabsTrigger>
                            <TabsTrigger value="contact">Contact</TabsTrigger>
                            <TabsTrigger value="medical">Medical</TabsTrigger>
                            <TabsTrigger value="membership">Membership</TabsTrigger>
                        </TabsList>

                        {/* Personal Information Tab */}
                        <TabsContent value="personal" className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="firstName">First Name *</Label>
                                    <Input
                                        id="firstName"
                                        {...register("firstName")}
                                        placeholder="John"
                                        className={errors.firstName ? "border-red-500" : ""}
                                    />
                                    {errors.firstName && (
                                        <p className="text-sm text-red-500 mt-1">
                                            {errors.firstName.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="lastName">Last Name *</Label>
                                    <Input
                                        id="lastName"
                                        {...register("lastName")}
                                        placeholder="Doe"
                                        className={errors.lastName ? "border-red-500" : ""}
                                    />
                                    {errors.lastName && (
                                        <p className="text-sm text-red-500 mt-1">
                                            {errors.lastName.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                                    <Input
                                        id="dateOfBirth"
                                        type="date"
                                        {...register("dateOfBirth")}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="gender">Gender</Label>
                                    <Select onValueChange={(value) => setValue("gender", value as Gender)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select gender" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="male">Male</SelectItem>
                                            <SelectItem value="female">Female</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="address">Address</Label>
                                <Textarea
                                    id="address"
                                    {...register("address")}
                                    placeholder="123 Main St, City, State 12345"
                                    rows={2}
                                />
                            </div>
                        </TabsContent>

                        {/* Contact Information Tab */}
                        <TabsContent value="contact" className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="email">Email Address *</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        {...register("email")}
                                        placeholder="john.doe@example.com"
                                        className={errors.email ? "border-red-500" : ""}
                                    />
                                    {errors.email && (
                                        <p className="text-sm text-red-500 mt-1">
                                            {errors.email.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="phone">Phone Number *</Label>
                                    <Input
                                        id="phone"
                                        {...register("phone")}
                                        placeholder="(555) 123-4567"
                                        className={errors.phone ? "border-red-500" : ""}
                                    />
                                    {errors.phone && (
                                        <p className="text-sm text-red-500 mt-1">
                                            {errors.phone.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <Label className="flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4" />
                                        Emergency Contact
                                    </Label>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <Label htmlFor="emergencyName">Name</Label>
                                        <Input
                                            id="emergencyName"
                                            {...register("emergencyContact.name")}
                                            placeholder="Jane Doe"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="emergencyPhone">Phone</Label>
                                        <Input
                                            id="emergencyPhone"
                                            {...register("emergencyContact.phone")}
                                            placeholder="(555) 987-6543"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="emergencyRelationship">Relationship</Label>
                                        <Input
                                            id="emergencyRelationship"
                                            {...register("emergencyContact.relationship")}
                                            placeholder="Spouse"
                                        />
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        {/* Medical Information Tab */}
                        <TabsContent value="medical" className="space-y-4">
                            <div>
                                <Label className="flex items-center gap-2">
                                    <Heart className="h-4 w-4" />
                                    Medical Conditions
                                </Label>
                                <p className="text-sm text-muted-foreground mb-2">
                                    Select any relevant medical conditions
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {commonMedicalConditions.map((condition) => (
                                        <Badge
                                            key={condition}
                                            variant={medicalConditions.includes(condition) ? "default" : "outline"}
                                            className="cursor-pointer"
                                            onClick={() => handleMedicalConditionToggle(condition)}
                                        >
                                            {condition}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <Label>Allergies</Label>
                                <p className="text-sm text-muted-foreground mb-2">
                                    Select any known allergies
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {commonAllergies.map((allergy) => (
                                        <Badge
                                            key={allergy}
                                            variant={medicalAllergies.includes(allergy) ? "default" : "outline"}
                                            className="cursor-pointer"
                                            onClick={() => handleAllergyToggle(allergy)}
                                        >
                                            {allergy}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="emergencyNotes">Emergency Medical Notes</Label>
                                <Textarea
                                    id="emergencyNotes"
                                    {...register("medicalInfo.emergencyNotes")}
                                    placeholder="Any important medical information that emergency personnel should know..."
                                    rows={3}
                                />
                            </div>
                        </TabsContent>

                        {/* Membership Tab */}
                        <TabsContent value="membership" className="space-y-4">
                            <div>
                                <Label htmlFor="membershipPackage">Membership Package *</Label>
                                <Select onValueChange={(value) => setValue("membershipPackageId", value)}>
                                    <SelectTrigger className={errors.membershipPackageId ? "border-red-500" : ""}>
                                        <SelectValue placeholder="Select a membership package" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availableMembershipPackages.map((pkg) => (
                                            <SelectItem key={pkg.id} value={pkg.id}>
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{pkg.name}</span>
                                                    <span className="text-sm text-muted-foreground">
                                                        ${pkg.price} {pkg.durationMonths ? `/ ${pkg.durationMonths} months` : ""}
                                                    </span>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.membershipPackageId && (
                                    <p className="text-sm text-red-500 mt-1">
                                        A membership package is required
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="autoRenew"
                                    checked={watch("autoRenew")}
                                    onCheckedChange={(checked) => setValue("autoRenew", checked as boolean)}
                                />
                                <Label htmlFor="autoRenew">Auto-renew membership</Label>
                            </div>
                        </TabsContent>
                    </Tabs>

                    <div className="flex justify-end space-x-2 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => reset()}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? "Registering..." : "Register Member"}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}