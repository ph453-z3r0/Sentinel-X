import { useState } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { AlertCard } from "@/components/alerts/AlertCard";
import { AlertFilters } from "@/components/alerts/AlertFilters";
import { AlertCardSkeleton } from "@/components/ui/LoadingSkeleton";
import { fetchRecentAlerts } from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import { ThreatSeverity, ThreatAlert } from "@/types/threat";
import { Bell } from "lucide-react";

export default function Alerts() {
  const [selectedSeverity, setSelectedSeverity] = useState<ThreatSeverity | 'ALL'>('ALL');
  const [selectedTime, setSelectedTime] = useState<'1h' | '24h' | '7d' | '30d'>('24h');

  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ['alerts'],
    queryFn: fetchRecentAlerts
  });

  const filteredAlerts = alerts.filter(alert =>
    selectedSeverity === 'ALL' || alert.severity === selectedSeverity
  );

  const handleAcknowledge = (id: string) => {
    // In a real app, optimize update or refetch
    console.log('Ack:', id);
  };

  const handleInvestigate = (id: string) => {
    // Navigate to investigation view
    console.log('Investigate:', id);
  };

  const unacknowledgedCount = alerts.filter(a => !a.acknowledged).length;

  return (
    <PageContainer
      title="Alerts"
      subtitle={`${unacknowledgedCount} pending`}
    >
      <div className="space-y-4">
        <AlertFilters
          selectedSeverity={selectedSeverity}
          selectedTime={selectedTime}
          onSeverityChange={setSelectedSeverity}
          onTimeChange={setSelectedTime}
        />

        {isLoading ? (
          <div className="space-y-3">
            <AlertCardSkeleton />
            <AlertCardSkeleton />
            <AlertCardSkeleton />
          </div>
        ) : filteredAlerts.length > 0 ? (
          <div className="space-y-3">
            {filteredAlerts.map((alert, index) => (
              <div
                key={alert.id}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <AlertCard
                  alert={alert}
                  onAcknowledge={handleAcknowledge}
                  onInvestigate={handleInvestigate}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <Bell className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">
              No alerts matching your filters
            </p>
          </div>
        )}
      </div>
    </PageContainer>
  );
}
