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
    <GlassCard hover className="flex items-center gap-4">
      <div className={cn("p-3 rounded-lg", iconBgColors[severity])}>
        <Icon className={cn("w-6 h-6", severityColors[severity])} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="data-label truncate">{label}</p>
        <p className={cn("text-2xl font-bold font-mono", severityColors[severity])}>
          {value}
        </p>
      </div>
      {trend && (
        <div className={cn(
          "text-sm font-medium",
          trend.direction === 'up' ? 'text-destructive' : 'text-success'
        )}>
          {trend.direction === 'up' ? '↑' : '↓'} {trend.value}%
        </div>
      )}
    </GlassCard>
  );
}
