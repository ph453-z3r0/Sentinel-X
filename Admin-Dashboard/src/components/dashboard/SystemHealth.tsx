import { SystemHealth as SystemHealthType } from '@/types/dashboard';
import { formatDistanceToNow } from 'date-fns';
import { Activity, Database, Cpu, Network, Brain } from 'lucide-react';

interface SystemHealthProps {
  systems: SystemHealthType[];
}

const systemIcons: Record<string, React.ElementType> = {
  'MongoDB': Database,
  'Redis Cache': Cpu,
  'Neo4j Graph': Network,
  'API Gateway': Activity,
  'ML Pipeline': Brain,
};

export function SystemHealthPanel({ systems }: SystemHealthProps) {
  return (
    <div className="data-card">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold">System Health</h2>
      </div>
      <div className="p-4 space-y-3">
        {systems.map((system) => {
          const Icon = systemIcons[system.name] || Activity;
          return (
            <div
              key={system.name}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={`status-indicator ${system.status === 'online' ? 'status-online' :
                  system.status === 'warning' ? 'status-warning' : 'status-offline'
                  }`} />
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{system.name}</span>
              </div>
              <div className="flex items-center gap-4">
                {typeof system.usage === 'number' && (
                  <span className={`text-xs font-mono font-medium ${system.status === 'warning' ? 'text-warning' : 'text-primary'
                    }`}>
                    {system.usage.toFixed(1)}{system.unit}
                  </span>
                )}
                {system.latency !== undefined && (
                  <span className={`text-xs font-mono ${system.latency > 100 ? 'text-warning' :
                    system.latency > 50 ? 'text-muted-foreground' : 'text-success'
                    }`}>
                    {system.latency}ms
                  </span>
                )}
                <span className="text-xs text-muted-foreground capitalize">
                  {system.status}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="px-4 pb-4">
        <p className="text-xs text-muted-foreground">
          Last checked: {formatDistanceToNow(new Date(systems[0]?.lastChecked || new Date()), { addSuffix: true })}
        </p>
      </div>
    </div>
  );
}
