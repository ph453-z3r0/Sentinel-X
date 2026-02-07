import { GlassCard } from "@/components/ui/GlassCard";
import { ThreatBadge } from "@/components/ui/ThreatBadge";
import { ThreatAlert } from "@/types/threat";
import { Button } from "@/components/ui/button";
import {
    Clock,
    Check,
    Search,
    ShieldAlert,
    Server
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface IncidentCardProps {
    incident: ThreatAlert;
    onAcknowledge?: (id: string) => void;
    onInvestigate?: (id: string) => void;
}

export function IncidentCard({ incident, onAcknowledge, onInvestigate }: IncidentCardProps) {
    const getIconColor = () => {
        switch (incident.severity) {
            case 'CRITICAL': return 'text-destructive';
            case 'HIGH': return 'text-orange-400';
            case 'MEDIUM': return 'text-warning';
            case 'LOW': return 'text-success';
        }
    };

    const getBorderColor = () => {
        if (incident.severity === 'CRITICAL') return 'border-l-destructive';
        if (incident.severity === 'HIGH') return 'border-l-orange-400';
        if (incident.severity === 'MEDIUM') return 'border-l-warning';
        return 'border-l-success';
    };

    return (
        <GlassCard
            className={cn(
                "p-4 border-l-4 animate-fade-in",
                getBorderColor(),
                incident.severity === 'CRITICAL' && !incident.acknowledged && "animate-pulse-scale"
            )}
        >
            <div className="flex items-start gap-3">
                <div className={cn("p-2 rounded-lg bg-secondary", getIconColor())}>
                    <ShieldAlert className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <ThreatBadge severity={incident.severity} size="sm" pulse={incident.severity === 'CRITICAL' && !incident.acknowledged} />
                        {incident.acknowledged && (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-success/10 text-[10px] font-bold text-success border border-success/20 animate-in fade-in zoom-in duration-300">
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                                ACKNOWLEDGED
                            </span>
                        )}
                    </div>

                    <h3 className="font-semibold text-sm mb-1">{incident.title}</h3>
                    <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                        {incident.description}
                    </p>

                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDistanceToNow(new Date(incident.timestamp), { addSuffix: true })}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Server className="w-3 h-3" />
                            <span>{incident.source}</span>
                        </div>
                    </div>
                </div>
            </div>

        </GlassCard>
    );
}
