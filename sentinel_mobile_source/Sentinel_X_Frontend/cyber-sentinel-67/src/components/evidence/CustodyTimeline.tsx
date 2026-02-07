import { GlassCard } from "@/components/ui/GlassCard";
import { CustodyEvent, Evidence } from "@/types/threat";
import {
  CheckCircle2,
  Clock,
  Hash,
  User,
  Copy
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface CustodyTimelineProps {
  evidence: Evidence;
}

export function CustodyTimeline({ evidence }: CustodyTimelineProps) {
  const copyHash = () => {
    navigator.clipboard.writeText(evidence.hash);
  };

  const safeFormatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return "Processing...";
      return format(date, 'MMM d, HH:mm');
    } catch (e) {
      return "Processing...";
    }
  };

  return (
    <GlassCard className="p-4">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold mb-1">{evidence.filename || 'Evidence'}</h3>
          <p className="text-xs text-muted-foreground uppercase">{evidence.type}</p>
        </div>
        <span className={cn(
          "px-2 py-1 rounded text-xs font-medium",
          "bg-success/20 text-success border border-success/30"
        )}>
          Verified
        </span>
      </div>

      {/* Hash Display */}
      <div className="mb-4 p-3 rounded-lg bg-secondary/50">
        <div className="flex items-center justify-between mb-1">
          <span className="data-label flex items-center gap-1">
            <Hash className="w-3 h-3" />
            Evidence Hash
          </span>
          <button
            onClick={copyHash}
            className="p-1 rounded hover:bg-secondary transition-colors"
          >
            <Copy className="w-3 h-3 text-muted-foreground" />
          </button>
        </div>
        <p className="font-mono text-xs text-foreground break-all">
          {evidence.hash}
        </p>
      </div>

      {/* Timeline */}
      <div>
        <h4 className="data-label mb-3">Chain of Custody</h4>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-3 top-3 bottom-3 w-px bg-border" />

          <div className="space-y-4">
            {evidence.chainOfCustody.map((event, index) => (
              <div
                key={index}
                className="relative flex gap-3 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={cn(
                  "relative z-10 flex items-center justify-center w-6 h-6 rounded-full",
                  index === 0 ? "bg-primary" : "bg-secondary"
                )}>
                  <CheckCircle2 className={cn(
                    "w-3.5 h-3.5",
                    index === 0 ? "text-primary-foreground" : "text-muted-foreground"
                  )} />
                </div>

                <div className="flex-1 pb-4">
                  <p className="text-sm font-medium">{event.action}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {event.actor}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {safeFormatDate(event.timestamp)}
                    </span>
                  </div>
                  {event.notes && (
                    <p className="mt-2 text-xs text-muted-foreground italic">
                      "{event.notes}"
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
