import { AlertTriangle, CheckCircle, Clock, FileWarning, TrendingUp } from 'lucide-react';
import { CaseData } from '@/types/dashboard';

interface StatsCardsProps {
  cases: CaseData[];
}

export function StatsCards({ cases }: StatsCardsProps) {
  const stats = {
    total: cases.length,
    open: cases.filter(c => c.status === 'open' || c.status === 'investigating').length,
    critical: cases.filter(c => c.threatLevel === 'critical').length,
    escalated: cases.filter(c => c.status === 'escalated').length,
    closed: cases.filter(c => c.status === 'closed').length,
  };

  const cards = [
    {
      label: 'Active Cases',
      value: stats.open,
      icon: Clock,
      trend: '+12%',
      trendUp: true,
      variant: 'primary' as const,
    },
    {
      label: 'Critical Threats',
      value: stats.critical,
      icon: AlertTriangle,
      trend: '+3',
      trendUp: true,
      variant: 'destructive' as const,
    },
    {
      label: 'Escalated to LEA',
      value: stats.escalated,
      icon: FileWarning,
      trend: '2 pending',
      trendUp: false,
      variant: 'warning' as const,
    },
    {
      label: 'Cases Resolved',
      value: stats.closed,
      icon: CheckCircle,
      trend: '+8%',
      trendUp: true,
      variant: 'success' as const,
    },
  ];

  const variantStyles = {
    primary: 'border-primary/30 bg-primary/5',
    destructive: 'border-destructive/30 bg-destructive/5',
    warning: 'border-warning/30 bg-warning/5',
    success: 'border-success/30 bg-success/5',
  };

  const iconStyles = {
    primary: 'text-primary',
    destructive: 'text-destructive',
    warning: 'text-warning',
    success: 'text-success',
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`data-card border ${variantStyles[card.variant]} transition-all hover:scale-[1.02]`}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="text-3xl font-bold font-mono mt-1">{card.value}</p>
            </div>
            <div className={`p-2 rounded-lg bg-background/50 ${iconStyles[card.variant]}`}>
              <card.icon className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs">
            <TrendingUp className={`h-3 w-3 ${card.trendUp ? 'text-success' : 'text-muted-foreground'}`} />
            <span className={card.trendUp ? 'text-success' : 'text-muted-foreground'}>
              {card.trend}
            </span>
            <span className="text-muted-foreground">from last week</span>
          </div>
        </div>
      ))}
    </div>
  );
}
