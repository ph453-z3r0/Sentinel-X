import { GlassCard } from "@/components/ui/GlassCard";
import { Info, Shield, CheckCircle2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export function SystemInfo() {
    const infoGroups = [
        { label: "Platform", value: "Sentinel-X v1.4.2", status: "stable" },
        { label: "AI Engine", value: "Quantum Core v2", status: "online" },
        { label: "Database", value: "PostgrSQL Distributed", status: "online" },
        { label: "Uptime", value: "142h 12m 04s", icon: Clock }
    ];

    return (
        <GlassCard className="p-4 bg-primary/5 border-primary/20">
            <div className="flex items-center gap-2 mb-4">
                <Info className="w-4 h-4 text-primary" />
                <h3 className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Technical Specifications</h3>
            </div>

            <div className="grid gap-2.5">
                {infoGroups.map((group, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-background/30 border border-border/10">
                        <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground uppercase font-semibold leading-none mb-1">{group.label}</span>
                            <span className="text-xs font-mono font-medium truncate max-w-[150px]">{group.value}</span>
                        </div>
                        {group.status ? (
                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20">
                                <CheckCircle2 className="w-2.5 h-2.5 text-green-500" />
                                <span className="text-[9px] uppercase font-bold text-green-500 tracking-tighter">{group.status}</span>
                            </div>
                        ) : group.icon ? (
                            <group.icon className="w-3 h-3 text-muted-foreground/60" />
                        ) : null}
                    </div>
                ))}
            </div>

            <div className="mt-4 pt-3 border-t border-border/20 flex items-center justify-between">
                <div className="flex items-center gap-1">
                    <Shield className="w-3 h-3 text-primary" />
                    <span className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">Encrypted Node</span>
                </div>
                <span className="text-[9px] font-mono text-muted-foreground/60 uppercase">E04-DC-02</span>
            </div>
        </GlassCard>
    );
}
