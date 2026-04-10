import { Metadata } from 'next';
import ClientLeaderboardView from './ClientLeaderboardView';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
    title: 'Leaderboard',
    description: 'View the performance of all members in this cohort.',
};

async function getCohortName(cohortId: string, cookieHeader: string) {
    try {
        const res = await fetch(`${process.env.BACKEND_URL}/cohorts/${cohortId}`, {
            headers: {
                Cookie: cookieHeader
            }
        });

        if (!res.ok) return null;

        const data = await res.json();
        return data.name;
    } catch (error) {
        console.error("Error fetching cohort name:", error);
        return null;
    }
}

export default async function LeaderboardPage({
    params,
    searchParams
}: {
    params: Promise<{ id: string; cohortId: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const { cohortId } = await params;
    const resolvedSearchParams = await searchParams;
    const cookieHeader = (await cookies()).toString();

    // Fetch the cohort name on the server
    const cohortName = await getCohortName(cohortId, cookieHeader);

    // Parse batchId from query params
    let batchId: number | null = null;
    if (resolvedSearchParams && resolvedSearchParams.batchId) {
        const batchIdStr = Array.isArray(resolvedSearchParams.batchId) ? resolvedSearchParams.batchId[0] : resolvedSearchParams.batchId;
        const parsed = parseInt(batchIdStr, 10);
        if (!isNaN(parsed)) batchId = parsed;
    }

    return <ClientLeaderboardView
        cohortId={cohortId}
        cohortName={cohortName}
        view='learner'
        batchId={batchId}
    />;
} 