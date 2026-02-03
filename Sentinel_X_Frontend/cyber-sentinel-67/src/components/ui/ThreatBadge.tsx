import { cn } from "@/lib/utils";
import { ThreatSeverity } from "@/types/threat";

interface ThreatBadgeProps {
  severity: ThreatSeverity;
  pulse?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ThreatBadge({ severity, pulse = false, size = 'md' }: ThreatBadgeProps) {
  const severityClasses = {
    CRITICAL: 'threat-critical',
    HIGH: 'threat-high',
    MEDIUM: 'threat-medium',
    LOW: 'threat-low'
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5'
  };

  return (
    <span 
      className={cn(
        "inline-flex items-center font-semibold rounded-md border uppercase tracking-wider font-mono",
        severityClasses[severity],
        sizeClasses[size],
        pulse && severity === 'CRITICAL' && "animate-threat-pulse"
      )}
    >
      {severity}
    </span>
  );
}
