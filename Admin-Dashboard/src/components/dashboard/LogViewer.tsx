import { useState } from 'react';
import { LogEntry } from '@/types/dashboard';
import { format } from 'date-fns';
import { Filter, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface LogViewerProps {
  logs: LogEntry[];
}

const levelStyles: Record<string, { bg: string; text: string }> = {
  info: { bg: 'bg-primary/20', text: 'text-primary' },
  warn: { bg: 'bg-warning/20', text: 'text-warning' },
  error: { bg: 'bg-destructive/20', text: 'text-destructive' },
  debug: { bg: 'bg-muted', text: 'text-muted-foreground' },
};

export function LogViewer({ logs }: LogViewerProps) {
  const [filter, setFilter] = useState<string | null>(null);

  const filteredLogs = filter 
    ? logs.filter(log => log.level === filter)
    : logs;

  const levels = ['info', 'warn', 'error', 'debug'];

  return (
    <div className="data-card h-full flex flex-col">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-primary" />
          <h2 className="font-semibold">Live Logs</h2>
        </div>
        <div className="flex items-center gap-1">
          <Filter className="h-4 w-4 text-muted-foreground mr-2" />
          {levels.map(level => (
            <Button
              key={level}
              variant={filter === level ? 'secondary' : 'ghost'}
              size="sm"
              className="text-xs h-7 px-2"
              onClick={() => setFilter(filter === level ? null : level)}
            >
              {level.toUpperCase()}
            </Button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-cyber p-2 font-mono text-xs space-y-1">
        {filteredLogs.map((log) => (
          <div
            key={log.id}
            className="flex items-start gap-2 p-2 rounded hover:bg-secondary/30 transition-colors"
          >
            <span className="text-muted-foreground shrink-0">
              {format(new Date(log.timestamp), 'HH:mm:ss')}
            </span>
            <Badge 
              variant="outline" 
              className={`${levelStyles[log.level].bg} ${levelStyles[log.level].text} border-0 text-[10px] shrink-0`}
            >
              {log.level.toUpperCase()}
            </Badge>
            <span className="text-muted-foreground shrink-0">[{log.source}]</span>
            <span className="text-foreground">{log.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
