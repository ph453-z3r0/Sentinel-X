import { GlassCard } from "@/components/ui/GlassCard";
import { Activity, Cpu, Database, HardDrive, Wifi } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchSystemHealth } from "@/services/api";
import { cn } from "@/lib/utils";

export function SystemHealth() {
    const { data: healthData } = useQuery({
        queryKey: ['systemHealth'],
        queryFn: fetchSystemHealth,
        refetchInterval: 5000 // Poll every 5s
    });

    // Default or Parse Data
    const metrics = {
        cpu: healthData?.find((m: any) => m.name === "CPU Load")?.usage || 0,
        ram: healthData?.find((m: any) => m.name === "Memory Usage")?.usage || 0,
        storage: healthData?.find((m: any) => m.name === "Disk Usage")?.usage || 0,
        latency: healthData?.find((m: any) => m.name === "API Gateway")?.latency || 0,
    };

    const MetricItem = ({
        label,
        value,
        unit,
        icon: Icon,
        color,
        percent
    }: {
        label: string,
        value: number,
        unit: string,
        icon: any,
        color: string,
        percent: number
    }) => (
        <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] uppercase font-bold tracking-tight text-muted-foreground px-0.5">
                <div className="flex items-center gap-1.5 text-foreground/80">
                    <Icon className={cn("w-3 h-3", color)} />
                    <span>{label}</span>
                </div>
                <span className="font-mono text-primary/80">{Math.round(value)}{unit}</span>
            </div>
            <div className="h-1.5 w-full bg-secondary/50 rounded-full overflow-hidden border border-border/10">
                <div
                    className={cn("h-full transition-all duration-1000 ease-in-out bg-current", color)}
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );

    return (
        <GlassCard className="p-4 flex flex-col gap-4 bg-secondary/10 border-border/20">
            <div className="flex items-center gap-2 mb-1">
                <Activity className="w-4 h-4 text-primary" />
                <h3 className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Pulse & Health</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                <MetricItem
                    label="Processor"
                    value={metrics.cpu}
                    unit="%"
                    percent={metrics.cpu}
                    icon={Cpu}
                    color="text-blue-400"
                />
                <MetricItem
                    label="Memory"
                    value={metrics.ram}
                    unit="%"
                    percent={metrics.ram}
                    icon={Database}
                    color="text-primary"
                />
                <MetricItem
                    label="Storage"
                    value={metrics.storage}
                    unit="%"
                    percent={metrics.storage}
                    icon={HardDrive}
                    color="text-orange-400"
                />
                <MetricItem
                    label="Net Latency"
                    value={metrics.latency}
                    unit="ms"
                    percent={Math.min((metrics.latency / 200) * 100, 100)}
                    icon={Wifi}
                    color="text-green-400"
                />
            </div>
        </GlassCard>
    );
}
