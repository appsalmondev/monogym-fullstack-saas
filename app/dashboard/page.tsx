import { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Suspense } from "react";

interface DashboardPageProps {
    searchParams: {
        gymId?: string;
    };
}

export const metadata: Metadata = {
    title: "Dashboard | MonoGym",
    description: "Gym management dashboard with real-time analytics and insights",
};

async function DashboardContent({ gymId }: { gymId: string }) {
    // Validate gymId exists and user has access
    if (!gymId) {
        notFound();
    }

    // In a real app, you would validate the gym exists and user has access
    // This would be done with server-side validation

    return <DashboardLayout gymId={gymId} />;
}

export default function DashboardPage({ searchParams }: DashboardPageProps) {
    const gymId = searchParams.gymId;

    if (!gymId) {
        // Redirect to gym selection if no gym is specified
        return (
            <div className="container mx-auto py-10">
                <div className="text-center space-y-4">
                    <h1 className="text-2xl font-bold">Select a Gym</h1>
                    <p className="text-muted-foreground">
                        Please select a gym to view its dashboard.
                    </p>
                    {/* Add gym selection component here */}
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-10">
            <Suspense fallback={<div>Loading dashboard...</div>}>
                <DashboardContent gymId={gymId} />
            </Suspense>
        </div>
    );
}