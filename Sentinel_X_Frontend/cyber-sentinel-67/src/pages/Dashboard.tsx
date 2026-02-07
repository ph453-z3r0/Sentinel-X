import { PageContainer } from "@/components/layout/PageContainer";
import { useQuery } from "@tanstack/react-query";
import { fetchDashboardStats } from "@/services/api";

import { ThreatChart } from "@/components/dashboard/ThreatChart";
import { StatCard } from "@/components/ui/StatCard";
import { Shield, Target, ShieldAlert, LayoutList } from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
    refetchInterval: 30000
  });

  if (statsLoading) {
    return (
      <PageContainer
        title="SENTINEL"
        subtitle="Cyber Threat Intelligence"
      >
        <div className="flex items-center justify-center p-12">
          <div className="text-muted-foreground animate-pulse">Initializing command center...</div>
        </div>
      </PageContainer>
    );
  }

  if (statsError || !stats) {
    const errorMsg = (statsError as Error)?.message || "Unknown error";
    return (
      <PageContainer title="SENTINEL" subtitle="Cyber Threat Intelligence">
        <div className="flex flex-col items-center justify-center p-12 gap-4">
          <div className="text-destructive font-semibold">Failed to load predictive analytics.</div>
          <div className="text-sm font-mono bg-secondary p-2 rounded text-muted-foreground">{errorMsg}</div>
          <p className="text-muted-foreground">Please check your connection or system status.</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
          >
            Retry
          </button>
        </div>
      </PageContainer>
    );
  }

  const chartData = stats?.threatsOverTime || [
    { date: '01/02', count: 12 },
    { date: '02/02', count: 18 },
    { date: '03/02', count: 15 },
    { date: '04/02', count: 22 },
    { date: '05/02', count: 30 },
    { date: '06/02', count: 25 },
  ];

  return (
    <PageContainer
      title="SENTINEL"
      subtitle="Cyber Threat Intelligence"
    >
      <div className="space-y-4 sm:space-y-6">
        {/* Analytical Stats Grid (2x2 Layout) */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <StatCard
            label="Total Threats"
            value={stats?.totalThreats || 1284}
            icon={Shield}
            trend={{ value: 12, direction: 'up' }}
            severity="primary"
          />
          <StatCard
            label="Active Campaigns"
            value={stats?.activeCampaigns || 8}
            icon={Target}
            severity="warning"
          />
          <StatCard
            label="Critical Incidents"
            value={stats?.criticalThreats || 42}
            icon={ShieldAlert}
            trend={{ value: 5, direction: 'down' }}
            severity="destructive"
          />
          <StatCard
            label="Pending Incidents"
            value={stats?.pendingAlerts || 15}
            icon={LayoutList}
            severity="primary"
          />
        </div>

        {/* Analytics Section */}
        <div className="w-full">
          <ThreatChart data={chartData} />
        </div>
      </div>
    </PageContainer>
  );
}
