import { useState } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { IOCInput } from "@/components/lookup/IOCInput";
import { IOCResultCard } from "@/components/lookup/IOCResultCard";
import { CardSkeleton } from "@/components/ui/LoadingSkeleton";
import { GlassCard } from "@/components/ui/GlassCard";
import { mockIOCResult } from "@/data/mockData";
import { ThreatIndicator, IndicatorType } from "@/types/threat";
import { Search, History } from "lucide-react";
import { fetchIOC } from "@/services/api";

export default function IOCLookup() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ThreatIndicator | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recentSearches] = useState<string[]>([
    '185.220.101.34',
    'malicious-domain.com',
    'abc123hash456'
  ]);

  const handleSearch = async (indicator: string, type: IndicatorType) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await fetchIOC(indicator);
      if (data.found) {
        // Derive dynamic tags based on score
        const tags = [];
        if (data.risk_score > 80) tags.push('Active Threat', 'Critical');
        else if (data.risk_score > 50) tags.push('Suspicious', 'Malicious');
        else if (data.risk_score > 10) tags.push('Low Reputation');
        else tags.push('Clean');

        setResult({
          id: 'res-1',
          value: data.value,
          type: data.type.toUpperCase() as IndicatorType,
          riskScore: data.risk_score,
          confidence: data.risk_score > 0 ? 80 + Math.round(data.risk_score / 10) : 99, // Dynamic confidence
          firstSeen: new Date().toISOString(), // In real app, this comes from backend
          lastSeen: new Date().toISOString(),
          tags: tags,
          relatedCases: data.linked_incidents,
          source: 'Sentinel Intelligence',
          status: 'active',
          severity: data.risk_score > 80 ? 'CRITICAL' : data.risk_score > 50 ? 'HIGH' : data.risk_score > 20 ? 'MEDIUM' : 'LOW',
          linkedCampaigns: []
        });
      } else {
        setError(data.message || "No intelligence found for this indicator");
      }
    } catch (err) {
      setError("Failed to fetch intelligence");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageContainer
      title="IOC Lookup"
      subtitle="Analyze Indicators of Compromise"
    >
      <div className="space-y-4">
        <IOCInput onSearch={handleSearch} isLoading={isLoading} />

        {/* Recent Searches */}
        {!result && !isLoading && (
          <GlassCard className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <History className="w-4 h-4 text-muted-foreground" />
              <span className="data-label">Recent Searches</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((search, index) => (
                <button
                  key={index}
                  className="px-3 py-1.5 rounded-lg bg-secondary text-sm font-mono text-muted-foreground hover:bg-secondary/80 hover:text-foreground transition-colors"
                >
                  {search}
                </button>
              ))}
            </div>
          </GlassCard>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        )}

        {/* Error State */}
        {error && (
          <GlassCard glowColor="destructive" className="p-4 text-center">
            <p className="text-destructive">{error}</p>
            <button className="mt-2 text-sm text-primary hover:underline">
              Retry
            </button>
          </GlassCard>
        )}

        {/* Result */}
        {result && !isLoading && (
          <IOCResultCard indicator={result} />
        )}

        {/* Empty State */}
        {!result && !isLoading && !error && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">
              Enter an indicator to analyze
            </p>
          </div>
        )}
      </div>
    </PageContainer>
  );
}
