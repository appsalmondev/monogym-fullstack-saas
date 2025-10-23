import { Metadata } from "next";
import { Suspense } from "react";
import { MemberManagementLayout } from "@/components/members/MemberManagementLayout";

interface MembersPageProps {
    searchParams: {
        gymId?: string;
        page?: string;
        search?: string;
        status?: string;
    };
}

export const metadata: Metadata = {
    title: "Member Management | MonoGym",
    description: "Manage gym members, registrations, and check-ins",
};

async function MemberManagementContent({ searchParams }: MembersPageProps) {
    const gymId = searchParams.gymId;

    if (!gymId) {
        return (
            <div className="container mx-auto py-10">
                <div className="text-center space-y-4">
                    <h1 className="text-2xl font-bold">Select a Gym</h1>
                    <p className="text-muted-foreground">
                        Please select a gym to manage its members.
                    </p>
                </div>
            </div>
        );
    }

    return <MemberManagementLayout gymId={gymId} searchParams={searchParams} />;
}

export default function MembersPage({ searchParams }: MembersPageProps) {
    return (
        <div className="container mx-auto py-10">
            <Suspense fallback={<div>Loading member management...</div>}>
                <MemberManagementContent searchParams={searchParams} />
            </Suspense>
        </div>
    );
}