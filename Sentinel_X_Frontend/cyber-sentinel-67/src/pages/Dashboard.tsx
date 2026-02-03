import { PageContainer } from "@/components/layout/PageContainer";

import { StatCard } from "@/components/ui/StatCard";
import { ThreatChart } from "@/components/dashboard/ThreatChart";
import { AttackDistribution } from "@/components/dashboard/AttackDistribution";
import { RecentIncidents } from "@/components/dashboard/RecentIncidents";
import { CampaignTicker } from "@/components/dashboard/CampaignTicker";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  AlertTriangle,
  Shield,
  Target,
  Bell
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchDashboardStats, fetchRecentAlerts, fetchCampaigns } from "@/services/api";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
    refetchInterval: 5000
  });

  const { data: alerts, isLoading: alertsLoading } = useQuery({
    queryKey: ['recentAlerts'],
    queryFn: fetchRecentAlerts,
    refetchInterval: 5000
  });

  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ['campaigns'],
    queryFn: fetchCampaigns,
    refetchInterval: 5000
  });

  if (statsLoading || alertsLoading || campaignsLoading) {
    return (
      <PageContainer
        title="SENTINEL"
        subtitle="Cyber Threat Intelligence"
      >
        <div className="flex items-center justify-center p-12">
          <div className="text-muted-foreground animate-pulse">Loading intelligence feed...</div>
        </div>
      </PageContainer>
    );
  }

  if (!stats) {
    return (
      <PageContainer title="SENTINEL" subtitle="Cyber Threat Intelligence">
        <div className="flex flex-col items-center justify-center p-12 gap-4">
          <div className="text-destructive font-semibold">Failed to load intelligence feed.</div>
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

  return (
    <PageContainer
      title="SENTINEL"
      subtitle="Cyber Threat Intelligence"
    >
      <div className="space-y-4">


        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Total Threats"
            value={stats.totalThreats.toLocaleString()}
            icon={Shield}
            severity="primary"
          />
          <StatCard
            label="Critical"
            value={stats.criticalThreats}
            icon={AlertTriangle}
            severity="destructive"
            trend={{ value: 12, direction: 'up' }}
          />
          <StatCard
            label="Campaigns"
            value={stats.activeCampaigns}
            icon={Target}
            severity="warning"
          />
          <StatCard
            label="Pending Alerts"
            value={stats.pendingAlerts}
            icon={Bell}
            severity="primary"
          />
        </div>

        {/* Campaign Ticker */}
        <CampaignTicker campaigns={campaigns || []} />

        {/* Charts */}
        <ThreatChart data={stats.threatsOverTime} />

        <AttackDistribution data={stats.attackTypeDistribution} />

        {/* Recent Incidents */}
        <RecentIncidents incidents={alerts || []} />
      </div>
    </PageContainer>
  );
}
