import { useState, useEffect } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { SystemHealthPanel } from '@/components/dashboard/SystemHealth';
import { LogViewer } from '@/components/dashboard/LogViewer';
import { mockSystemHealth, mockLogs } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, 
  RefreshCw, 
  Server, 
  Database, 
  Cpu, 
  HardDrive,
  Wifi,
  Clock,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

interface SystemMetric {
  name: string;
  value: number;
  max: number;
  unit: string;
  status: 'healthy' | 'warning' | 'critical';
}

const mockMetrics: SystemMetric[] = [
  { name: 'CPU Usage', value: 34, max: 100, unit: '%', status: 'healthy' },
  { name: 'Memory Usage', value: 6.2, max: 16, unit: 'GB', status: 'healthy' },
  { name: 'Disk Space', value: 142, max: 500, unit: 'GB', status: 'healthy' },
  { name: 'Network I/O', value: 245, max: 1000, unit: 'Mbps', status: 'healthy' },
  { name: 'Active Connections', value: 1247, max: 5000, unit: '', status: 'healthy' },
  { name: 'Request Queue', value: 23, max: 100, unit: '', status: 'warning' },
];

const HealthPage = () => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLastRefresh(new Date());
    }, 1000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'online':
        return 'text-success';
      case 'warning':
        return 'text-warning';
      case 'critical':
      case 'offline':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  const getProgressColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-success';
      case 'warning':
        return 'bg-warning';
      case 'critical':
        return 'bg-destructive';
      default:
        return 'bg-primary';
    }
  };

  const overallHealth = mockSystemHealth.every(s => s.status === 'online') ? 'healthy' :
    mockSystemHealth.some(s => s.status === 'offline') ? 'critical' : 'warning';

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background cyber-grid">
        <DashboardSidebar />
        
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm px-6 flex items-center gap-4">
            <SidebarTrigger />
            <Activity className="h-5 w-5 text-primary" />
            <div>
              <h1 className="text-lg font-bold">System Health</h1>
              <p className="text-xs text-muted-foreground font-mono">
                Last updated: {lastRefresh.toLocaleTimeString()}
              </p>
            </div>
            <div className="flex-1" />
            <Badge variant="outline" className={`${
              overallHealth === 'healthy' ? 'bg-success/20 text-success border-success/30' :
              overallHealth === 'warning' ? 'bg-warning/20 text-warning border-warning/30' :
              'bg-destructive/20 text-destructive border-destructive/30'
            }`}>
              {overallHealth === 'healthy' ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertTriangle className="h-3 w-3 mr-1" />}
              {overallHealth.charAt(0).toUpperCase() + overallHealth.slice(1)}
            </Badge>
            <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </header>

          <main className="flex-1 p-6 overflow-auto scrollbar-cyber">
            <div className="max-w-[1800px] mx-auto space-y-6">
              {/* Service Status Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                  <SystemHealthPanel systems={mockSystemHealth} />
                </div>

                {/* System Metrics */}
                <div className="lg:col-span-2 data-card">
                  <div className="p-4 border-b border-border">
                    <h2 className="font-semibold">System Metrics</h2>
                    <p className="text-xs text-muted-foreground mt-1">Real-time resource utilization</p>
                  </div>
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {mockMetrics.map((metric) => (
                      <div key={metric.name} className="p-4 rounded-lg bg-secondary/30">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">{metric.name}</span>
                          <span className={`text-sm font-mono ${getStatusColor(metric.status)}`}>
                            {metric.value}{metric.unit} / {metric.max}{metric.unit}
                          </span>
                        </div>
                        <div className="h-2 bg-secondary rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${getProgressColor(metric.status)} transition-all duration-500`}
                            style={{ width: `${(metric.value / metric.max) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Uptime Stats */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {mockSystemHealth.map((system) => (
                  <div key={system.name} className="data-card p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`status-indicator ${
                        system.status === 'online' ? 'status-online' :
                        system.status === 'warning' ? 'status-warning' : 'status-offline'
                      }`} />
                      <span className="text-sm font-medium">{system.name}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Latency</span>
                        <span className={`font-mono ${
                          system.latency && system.latency > 100 ? 'text-warning' : 'text-success'
                        }`}>
                          {system.latency}ms
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Uptime</span>
                        <span className="font-mono text-success">99.9%</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Status</span>
                        <span className={`font-mono capitalize ${getStatusColor(system.status)}`}>
                          {system.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Logs */}
              <div className="h-[400px]">
                <LogViewer logs={mockLogs} />
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default HealthPage;
