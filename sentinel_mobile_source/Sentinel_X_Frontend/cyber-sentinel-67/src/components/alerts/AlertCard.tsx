import { GlassCard } from "@/components/ui/GlassCard";
import { ThreatBadge } from "@/components/ui/ThreatBadge";
import { ThreatAlert } from "@/types/threat";
import { Button } from "@/components/ui/button";
import { 
  Clock, 
  Check, 
  Search, 
  AlertCircle,
  Server
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface AlertCardProps {
  alert: ThreatAlert;
  onAcknowledge?: (id: string) => void;
  onInvestigate?: (id: string) => void;
}

export function AlertCard({ alert, onAcknowledge, onInvestigate }: AlertCardProps) {
  const getIconColor = () => {
    switch (alert.severity) {
      case 'CRITICAL': return 'text-destructive';
      case 'HIGH': return 'text-orange-400';
      case 'MEDIUM': return 'text-warning';
      case 'LOW': return 'text-success';
    }
  };

  const getBorderColor = () => {
    if (alert.severity === 'CRITICAL') return 'border-l-destructive';
    if (alert.severity === 'HIGH') return 'border-l-orange-400';
    if (alert.severity === 'MEDIUM') return 'border-l-warning';
    return 'border-l-success';
  };

  return (
    <GlassCard 
      className={cn(
        "p-4 border-l-4 animate-fade-in",
        getBorderColor(),
        alert.severity === 'CRITICAL' && !alert.acknowledged && "animate-pulse-scale"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn("p-2 rounded-lg bg-secondary", getIconColor())}>
          <AlertCircle className="w-5 h-5" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <ThreatBadge severity={alert.severity} size="sm" pulse={alert.severity === 'CRITICAL' && !alert.acknowledged} />
            {alert.acknowledged && (
              <span className="inline-flex items-center gap-1 text-xs text-success">
                <Check className="w-3 h-3" />
                ACK
              </span>
            )}
          </div>
          
          <h3 className="font-semibold text-sm mb-1">{alert.title}</h3>
          <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
            {alert.description}
          </p>
          
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}</span>
            </div>
            <div className="flex items-center gap-1">
              <Server className="w-3 h-3" />
              <span>{alert.source}</span>
            </div>
          </div>
        </div>
      </div>

      {!alert.acknowledged && (
        <div className="flex gap-2 mt-4">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={() => onAcknowledge?.(alert.id)}
          >
            <Check className="w-4 h-4 mr-1" />
            Acknowledge
          </Button>
          <Button 
            size="sm" 
            className="flex-1 glow-primary"
            onClick={() => onInvestigate?.(alert.id)}
          >
            <Search className="w-4 h-4 mr-1" />
            Investigate
          </Button>
        </div>
      )}
    </GlassCard>
  );
}
