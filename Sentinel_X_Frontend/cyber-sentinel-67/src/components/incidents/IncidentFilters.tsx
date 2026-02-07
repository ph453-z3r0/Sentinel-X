import { GlassCard } from "@/components/ui/GlassCard";
import { ThreatSeverity } from "@/types/threat";
import { cn } from "@/lib/utils";
import { Clock, Filter } from "lucide-react";

interface IncidentFiltersProps {
    selectedSeverity: ThreatSeverity | 'ALL';
    selectedTime: '1h' | '24h' | '7d' | '30d';
    onSeverityChange: (severity: ThreatSeverity | 'ALL') => void;
    onTimeChange: (time: '1h' | '24h' | '7d' | '30d') => void;
}

const severities: (ThreatSeverity | 'ALL')[] = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
const timeRanges = [
    { value: '1h' as const, label: '1H' },
    { value: '24h' as const, label: '24H' },
    { value: '7d' as const, label: '7D' },
    { value: '30d' as const, label: '30D' },
];

export function IncidentFilters({
    selectedSeverity,
    selectedTime,
    onSeverityChange,
    onTimeChange
}: IncidentFiltersProps) {
    const getSeverityColor = (severity: ThreatSeverity | 'ALL', isSelected: boolean) => {
        if (!isSelected) return 'bg-secondary text-muted-foreground';
        switch (severity) {
            case 'CRITICAL': return 'bg-destructive text-destructive-foreground';
            case 'HIGH': return 'bg-orange-500 text-white';
            case 'MEDIUM': return 'bg-warning text-warning-foreground';
            case 'LOW': return 'bg-success text-success-foreground';
            default: return 'bg-primary text-primary-foreground';
        }
    };

    return (
        <GlassCard className="p-3">
            <div className="flex items-center gap-2 mb-3">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">Incident Filters</span>
            </div>

            {/* Severity Filter */}
            <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1">
                {severities.map((severity) => (
                    <button
                        key={severity}
                        onClick={() => onSeverityChange(severity)}
                        className={cn(
                            "px-2.5 py-1.5 rounded-md text-xs font-medium transition-all flex-shrink-0",
                            getSeverityColor(severity, selectedSeverity === severity)
                        )}
                    >
                        {severity}
                    </button>
                ))}
            </div>

            {/* Time Filter */}
            <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-muted-foreground" />
                <div className="flex gap-1">
                    {timeRanges.map(({ value, label }) => (
                        <button
                            key={value}
                            onClick={() => onTimeChange(value)}
                            className={cn(
                                "px-2 py-1 rounded text-xs font-medium transition-all",
                                selectedTime === value
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                            )}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>
        </GlassCard>
    );
}
