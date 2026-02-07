import { useState } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { IncidentCard } from "@/components/incidents/IncidentCard";
import { IncidentFilters } from "@/components/incidents/IncidentFilters";
import { AlertCardSkeleton } from "@/components/ui/LoadingSkeleton";
import { fetchRecentAlerts } from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import { ThreatSeverity, ThreatAlert } from "@/types/threat";
import { ShieldAlert } from "lucide-react";

export default function Incidents() {
    const [selectedSeverity, setSelectedSeverity] = useState<ThreatSeverity | 'ALL'>('ALL');
    const [selectedTime, setSelectedTime] = useState<'1h' | '24h' | '7d' | '30d'>('24h');
    const [localAcks, setLocalAcks] = useState<string[]>([]);

    const { data: alerts = [], isLoading } = useQuery({
        queryKey: ['alerts'],
        queryFn: fetchRecentAlerts
    });

    const processedIncidents = alerts.map(alert => ({
        ...alert,
        acknowledged: alert.acknowledged || localAcks.includes(alert.id)
    }));

    const filteredIncidents = processedIncidents.filter(alert =>
        selectedSeverity === 'ALL' || alert.severity === selectedSeverity
    );

    const handleAcknowledge = (id: string) => {
        setLocalAcks(prev => [...prev, id]);
        console.log('Incident Acknowledged:', id);
    };

    const handleInvestigate = (id: string) => {
        console.log('Investigate:', id);
    };

    const unacknowledgedCount = processedIncidents.filter(a => !a.acknowledged).length;

    return (
        <PageContainer
            title="Incidents"
            subtitle={`${unacknowledgedCount} pending`}
        >
            <div className="space-y-4">
                <IncidentFilters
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
                ) : filteredIncidents.length > 0 ? (
                    <div className="space-y-3">
                        {filteredIncidents.map((incident, index) => (
                            <div
                                key={incident.id}
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                <IncidentCard
                                    incident={incident}
                                    onAcknowledge={handleAcknowledge}
                                    onInvestigate={handleInvestigate}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                            <ShieldAlert className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <p className="text-muted-foreground">
                            No incidents matching your filters
                        </p>
                    </div>
                )}
            </div>
        </PageContainer>
    );
}
