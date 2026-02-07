import { cn } from "@/lib/utils";
import { GlassCard } from "./GlassCard";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: number; direction: 'up' | 'down' };
  severity?: 'primary' | 'destructive' | 'warning' | 'success';
}

export function StatCard({ label, value, icon: Icon, trend, severity = 'primary' }: StatCardProps) {
  const severityColors = {
    primary: 'text-primary',
    destructive: 'text-destructive',
    warning: 'text-warning',
    success: 'text-success'
  };

  const iconBgColors = {
    primary: 'bg-primary/10',
    destructive: 'bg-destructive/10',
    warning: 'bg-warning/10',
    success: 'bg-success/10'
  };

  return (
    <GlassCard hover className="flex items-center gap-4 p-4">
      <div className={cn("p-2.5 rounded-lg", iconBgColors[severity])}>
        <Icon className={cn("w-5 h-5", severityColors[severity])} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide truncate">{label}</p>
        <p className="text-2xl font-semibold text-foreground tracking-tight">
          {value}
        </p>
      </div>
      {trend && (
        <div className={cn(
          "text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1",
          trend.direction === 'up'
            ? 'bg-destructive/10 text-destructive'
            : 'bg-success/10 text-success'
        )}>
          {trend.direction === 'up' ? '↑' : '↓'} {trend.value}%
        </div>
      )}
    </GlassCard>
  );
}
