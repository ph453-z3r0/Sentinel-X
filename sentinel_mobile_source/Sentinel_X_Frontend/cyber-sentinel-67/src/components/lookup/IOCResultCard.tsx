import { GlassCard } from "@/components/ui/GlassCard";
import { ThreatBadge } from "@/components/ui/ThreatBadge";
import { ThreatIndicator } from "@/types/threat";
import { 
  AlertTriangle, 
  Calendar, 
  Link2, 
  Shield, 
  Tag,
  ChevronRight
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface IOCResultCardProps {
  indicator: ThreatIndicator;
}

export function IOCResultCard({ indicator }: IOCResultCardProps) {
  const getGlowColor = () => {
    if (indicator.riskScore >= 80) return 'destructive';
    if (indicator.riskScore >= 60) return 'warning';
    return 'primary';
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-success';
    if (confidence >= 50) return 'text-warning';
    return 'text-muted-foreground';
  };

  return (
    <GlassCard glowColor={getGlowColor()} className="p-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <ThreatBadge severity={indicator.severity} pulse={indicator.severity === 'CRITICAL'} />
          </div>
          <p className="font-mono text-sm text-foreground break-all">{indicator.value}</p>
          <p className="text-xs text-muted-foreground mt-1 uppercase">{indicator.type}</p>
        </div>
        
        {/* Risk Score Circle */}
        <div className={cn(
          "flex flex-col items-center justify-center w-16 h-16 rounded-full border-2",
          indicator.riskScore >= 80 ? "border-destructive text-destructive" :
          indicator.riskScore >= 60 ? "border-warning text-warning" :
          indicator.riskScore >= 40 ? "border-amber-400 text-amber-400" :
          "border-success text-success"
        )}>
          <span className="text-xl font-bold font-mono">{indicator.riskScore}</span>
          <span className="text-[8px] uppercase">Risk</span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50">
          <Shield className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-[10px] text-muted-foreground uppercase">Confidence</p>
            <p className={cn("text-sm font-semibold font-mono", getConfidenceColor(indicator.confidence))}>
              {indicator.confidence}%
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50">
          <Link2 className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-[10px] text-muted-foreground uppercase">Campaigns</p>
            <p className="text-sm font-semibold font-mono text-primary">
              {indicator.linkedCampaigns.length}
            </p>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          <span>First: {format(new Date(indicator.firstSeen), 'MMM d, yyyy')}</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          <span>Last: {format(new Date(indicator.lastSeen), 'MMM d, yyyy')}</span>
        </div>
      </div>

      {/* Tags */}
      {indicator.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {indicator.tags.map((tag) => (
            <span 
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-secondary text-xs text-muted-foreground"
            >
              <Tag className="w-3 h-3" />
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Linked Campaigns */}
      {indicator.linkedCampaigns.length > 0 && (
        <div>
          <p className="data-label mb-2">Linked Campaigns</p>
          <div className="space-y-2">
            {indicator.linkedCampaigns.map((campaign) => (
              <button
                key={campaign}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-destructive/10 border border-destructive/20 text-sm hover:bg-destructive/20 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                  <span>{campaign}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
