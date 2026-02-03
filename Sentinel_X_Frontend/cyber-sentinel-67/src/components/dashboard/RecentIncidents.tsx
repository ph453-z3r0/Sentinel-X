import { GlassCard } from "@/components/ui/GlassCard";
import { ThreatBadge } from "@/components/ui/ThreatBadge";
import { ThreatAlert } from "@/types/threat";
import { Clock, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface RecentIncidentsProps {
  incidents: ThreatAlert[];
}

export function RecentIncidents({ incidents }: RecentIncidentsProps) {
  return (
    <GlassCard className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="data-label">Recent Incidents</h3>
        <button className="text-xs text-primary hover:underline">View All</button>
      </div>
      
      <div className="space-y-3">
        {incidents.map((incident, index) => (
          <div 
            key={incident.id}
            className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors cursor-pointer animate-fade-in"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <ThreatBadge severity={incident.severity} size="sm" pulse={incident.severity === 'CRITICAL'} />
              </div>
              <p className="text-sm font-medium truncate">{incident.title}</p>
              <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{formatDistanceToNow(new Date(incident.timestamp), { addSuffix: true })}</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
