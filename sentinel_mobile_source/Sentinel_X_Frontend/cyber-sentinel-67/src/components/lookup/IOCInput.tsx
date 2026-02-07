import { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { IndicatorType } from "@/types/threat";
import {
  Search,
  Loader2,
  ShieldAlert
} from "lucide-react";
import { cn } from "@/lib/utils";

interface IOCInputProps {
  onSearch: (indicator: string, type: IndicatorType) => void;
  isLoading?: boolean;
}

export function IOCInput({ onSearch, isLoading = false }: IOCInputProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      // We pass 'unknown' as type, backend will auto-detect
      onSearch(value.trim(), 'unknown' as IndicatorType);
    }
  };

  return (
    <GlassCard glowColor="primary" className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <ShieldAlert className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-semibold">IOC Lookup</h2>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        Enter an IP, Domain, URL, Hash, or Phone Number. The system will automatically identify the type.
      </p>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. 1.1.1.1, example.com, +1555000000..."
            className="w-full pl-11 pr-4 py-3 bg-secondary border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary font-mono text-sm"
          />
        </div>

        <Button
          type="submit"
          className="w-full h-12 text-base font-semibold glow-primary"
          disabled={!value.trim() || isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Search className="w-5 h-5 mr-2" />
              Analyze Indicator
            </>
          )}
        </Button>
      </form>
    </GlassCard>
  );
}
