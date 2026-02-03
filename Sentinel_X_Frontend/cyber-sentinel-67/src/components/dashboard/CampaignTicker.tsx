import { GlassCard } from "@/components/ui/GlassCard";
import { ThreatBadge } from "@/components/ui/ThreatBadge";
import { Campaign } from "@/types/threat";
import { Activity } from "lucide-react";

interface CampaignTickerProps {
  campaigns: Campaign[];
}

export function CampaignTicker({ campaigns }: CampaignTickerProps) {
  return (
    <GlassCard glowColor="primary" className="p-3 overflow-hidden">
      <div className="flex items-center gap-2 mb-3">
        <Activity className="w-4 h-4 text-primary animate-pulse" />
        <span className="data-label">Active Campaigns</span>
      </div>
      
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {campaigns.map((campaign) => (
          <div 
            key={campaign.id}
            className="flex-shrink-0 p-3 rounded-lg bg-secondary/50 border border-border/50 min-w-[200px]"
          >
            <div className="flex items-center justify-between mb-2">
              <ThreatBadge severity={campaign.severity} size="sm" />
              <span className="text-xs text-muted-foreground font-mono">
                {campaign.indicators.length} IOCs
              </span>
            </div>
            <p className="text-sm font-medium truncate">{campaign.name}</p>
            <p className="text-xs text-muted-foreground truncate mt-1">
              {campaign.description}
            </p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
