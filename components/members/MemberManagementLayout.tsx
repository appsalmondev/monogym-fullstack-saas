"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Search,
    Plus,
    Filter,
    Download,
    QrCode,
    Rss,
    UserCheck,
    Calendar,
    Mail,
    Phone
} from "lucide-react";
import { MemberRegistrationForm } from "./MemberRegistrationForm";
import { CheckInInterface } from "./CheckInInterface";
import { format } from "date-fns";

interface Member {
    id: string;
    memberNumber: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    dateOfBirth?: string;
    gender?: string;
    joinDate: string;
    isActive: boolean;
    photo?: string;
    qrCode?: string;
    rfidCard?: string;
}

interface MemberManagementLayoutProps {
    gymId: string;
    searchParams?: {
        page?: string;
        search?: string;
        status?: string;
    };
}

export function MemberManagementLayout({
    gymId,
    searchParams
}: MemberManagementLayoutProps) {
    const [activeTab, setActiveTab] = useState("members");
    const [members, setMembers] = useState<Member[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(searchParams?.search || "");
    const [statusFilter, setStatusFilter] = useState(searchParams?.status || "all");
    const [page, setPage] = useState(parseInt(searchParams?.page || "1"));
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    // Mock data for membership packages
    const membershipPackages = [
        {
            id: "1",
            name: "Basic Monthly",
            type: "monthly",
            price: 49.99,
            durationMonths: 1,
        },
        {
            id: "2",
            name: "Premium Annual",
            type: "annual",
            price: 499.99,
            durationMonths: 12,
        },
    ];

    const fetchMembers = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                gymId,
                page: page.toString(),
                limit: "20",
                ...(searchTerm && { search: searchTerm }),
                ...(statusFilter && statusFilter !== "all" && { status: statusFilter }),
            });

            const response = await fetch(`/api/members?${params}`);
            if (!response.ok) throw new Error("Failed to fetch members");

            const data = await response.json();
            setMembers(data.members);
            setTotalPages(data.pagination.totalPages);
            setTotal(data.pagination.total);
        } catch (error) {
            console.error("Error fetching members:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers();
    }, [gymId, page, searchTerm, statusFilter]);

    const handleMemberRegistered = async () => {
        // Refresh member list after registration
        fetchMembers();
    };

    const handleSearch = (value: string) => {
        setSearchTerm(value);
        setPage(1); // Reset to first page on search
    };

    const handleStatusFilter = (value: string) => {
        setStatusFilter(value);
        setPage(1); // Reset to first page on filter
    };

    const getStatusBadge = (isActive: boolean) => {
        return (
            <Badge variant={isActive ? "default" : "secondary"}>
                {isActive ? "Active" : "Inactive"}
            </Badge>
        );
    };

    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    };

    const formatDate = (dateString: string) => {
        try {
            return format(new Date(dateString), "MMM dd, yyyy");
        } catch {
            return dateString;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Member Management</h1>
                    <p className="text-muted-foreground">
                        Manage gym members, registrations, and check-ins
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                    </Button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                        <UserCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{total}</div>
                        <p className="text-xs text-muted-foreground">Registered members</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Members</CardTitle>
                        <UserCheck className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            {members.filter(m => m.isActive).length}
                        </div>
                        <p className="text-xs text-muted-foreground">Currently active</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">New This Month</CardTitle>
                        <Calendar className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">12</div>
                        <p className="text-xs text-muted-foreground">New signups</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Today's Check-ins</CardTitle>
                        <QrCode className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">24</div>
                        <p className="text-xs text-muted-foreground">Members checked in</p>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="members">Members</TabsTrigger>
                    <TabsTrigger value="register">Register Member</TabsTrigger>
                    <TabsTrigger value="checkin">Check-in</TabsTrigger>
                </TabsList>

                {/* Members List Tab */}
                <TabsContent value="members" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Members</CardTitle>
                                    <CardDescription>
                                        Manage and view all registered members
                                    </CardDescription>
                                </div>
                                <div className="flex gap-2">
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <Plus className="h-4 w-4 mr-2" />
                                                Add Member
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle>Register New Member</DialogTitle>
                                                <DialogDescription>
                                                    Add a new member to your gym
                                                </DialogDescription>
                                            </DialogHeader>
                                            <MemberRegistrationForm
                                                onSubmit={handleMemberRegistered}
                                                availableMembershipPackages={membershipPackages}
                                            />
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </div>

                            {/* Filters */}
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1">
                                    <Label htmlFor="search" className="sr-only">Search members</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="search"
                                            placeholder="Search members by name, email, phone..."
                                            value={searchTerm}
                                            onChange={(e) => handleSearch(e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                </div>

                                <Select value={statusFilter} onValueChange={handleStatusFilter}>
                                    <SelectTrigger className="w-[180px]">
                                        <Filter className="h-4 w-4 mr-2" />
                                        <SelectValue placeholder="Filter by status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Members</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardHeader>

                        <CardContent>
                            {loading ? (
                                <div className="space-y-4">
                                    {[...Array(5)].map((_, i) => (
                                        <div key={i} className="flex items-center gap-4 p-4 border rounded-lg animate-pulse">
                                            <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                                            <div className="flex-1 space-y-2">
                                                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {members.length === 0 ? (
                                        <div className="text-center py-8">
                                            <UserCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                            <h3 className="text-lg font-medium">No members found</h3>
                                            <p className="text-muted-foreground">
                                                Try adjusting your search or filters, or add a new member.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="rounded-md border">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Member</TableHead>
                                                        <TableHead>Contact</TableHead>
                                                        <TableHead>Member Number</TableHead>
                                                        <TableHead>Join Date</TableHead>
                                                        <TableHead>Status</TableHead>
                                                        <TableHead>Actions</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {members.map((member) => (
                                                        <TableRow key={member.id}>
                                                            <TableCell>
                                                                <div className="flex items-center gap-3">
                                                                    <Avatar>
                                                                        <AvatarImage src={member.photo} />
                                                                        <AvatarFallback>
                                                                            {getInitials(member.firstName, member.lastName)}
                                                                        </AvatarFallback>
                                                                    </Avatar>
                                                                    <div>
                                                                        <div className="font-medium">
                                                                            {member.firstName} {member.lastName}
                                                                        </div>
                                                                        <div className="text-sm text-muted-foreground">
                                                                            {member.memberNumber}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="space-y-1">
                                                                    <div className="flex items-center gap-2">
                                                                        <Mail className="h-3 w-3 text-muted-foreground" />
                                                                        <span className="text-sm">{member.email}</span>
                                                                    </div>
                                                                    <div className="flex items-center gap-2">
                                                                        <Phone className="h-3 w-3 text-muted-foreground" />
                                                                        <span className="text-sm">{member.phone}</span>
                                                                    </div>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="font-mono text-sm">
                                                                {member.memberNumber}
                                                            </TableCell>
                                                            <TableCell>
                                                                {formatDate(member.joinDate)}
                                                            </TableCell>
                                                            <TableCell>
                                                                {getStatusBadge(member.isActive)}
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex gap-2">
                                                                    <Button variant="outline" size="sm">
                                                                        View Profile
                                                                    </Button>
                                                                    <Button variant="outline" size="sm">
                                                                        Edit
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    )}

                                    {/* Pagination */}
                                    {totalPages > 1 && (
                                        <div className="flex items-center justify-between py-4">
                                            <div className="text-sm text-muted-foreground">
                                                Showing {((page - 1) * 20) + 1} to {Math.min(page * 20, total)} of {total} members
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setPage(page - 1)}
                                                    disabled={page === 1}
                                                >
                                                    Previous
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setPage(page + 1)}
                                                    disabled={page === totalPages}
                                                >
                                                    Next
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Register Member Tab */}
                <TabsContent value="register" className="space-y-4">
                    <MemberRegistrationForm
                        onSubmit={handleMemberRegistered}
                        availableMembershipPackages={membershipPackages}
                    />
                </TabsContent>

                {/* Check-in Tab */}
                <TabsContent value="checkin" className="space-y-4">
                    <CheckInInterface gymId={gymId} />
                </TabsContent>
            </Tabs>
        </div>
    );
}