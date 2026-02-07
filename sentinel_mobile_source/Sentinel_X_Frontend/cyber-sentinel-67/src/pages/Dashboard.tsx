import { PageContainer } from "@/components/layout/PageContainer";
import { useQuery } from "@tanstack/react-query";
import { fetchRecentAlerts, fetchDashboardStats } from "@/services/api";

import { SystemHealth } from "@/components/dashboard/SystemHealth";
import { SystemInfo } from "@/components/dashboard/SystemInfo";
import { ThreatChart } from "@/components/dashboard/ThreatChart";
import { RecentIncidents } from "@/components/dashboard/RecentIncidents";
import { StatCard } from "@/components/ui/StatCard";
import { ShieldAlert, Target, AlertTriangle, LayoutList } from "lucide-react";

export default function Dashboard() {
  const { data: alerts, isLoading: alertsLoading, error: alertsError } = useQuery({
    queryKey: ['recentAlerts'],
    queryFn: fetchRecentAlerts,
    refetchInterval: 5000
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
    refetchInterval: 30000
  });

  if (alertsLoading || statsLoading) {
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

  if (alertsError || !alerts) {
    const errorMsg = (alertsError as Error)?.message || "Unknown error";
    return (
      <PageContainer title="SENTINEL" subtitle="Cyber Threat Intelligence">
        <div className="flex flex-col items-center justify-center p-12 gap-4">
          <div className="text-destructive font-semibold">Failed to load intelligence feed.</div>
          <div className="text-sm font-mono bg-secondary p-2 rounded text-muted-foreground">{errorMsg}</div>
          <p className="text-muted-foreground">Please check your connection or login status.</p>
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
      <div className="space-y-6">
        {/* Analytical Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Threats"
            value={stats?.totalThreats || 1284}
            icon={ShieldAlert}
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
            label="Critical Alerts"
            value={stats?.criticalThreats || 42}
            icon={AlertTriangle}
            trend={{ value: 5, direction: 'down' }}
            severity="destructive"
          />
          <StatCard
            label="Pending Tasks"
            value={stats?.pendingAlerts || 15}
            icon={LayoutList}
            severity="primary"
          />
        </div>

        {/* System Health Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SystemHealth />
              <SystemInfo />
            </div>
            <ThreatChart data={chartData} />
          </div>
          <div className="lg:col-span-1">
            <RecentIncidents incidents={alerts.slice(0, 6)} />
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
