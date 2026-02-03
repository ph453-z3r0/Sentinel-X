import { useState, useMemo } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { StatsCards } from '@/components/dashboard/StatsCards';
import { CasesTable } from '@/components/dashboard/CasesTable';
import { CaseDetailModal } from '@/components/dashboard/CaseDetailModal';
import { IntelligenceGraph } from '@/components/dashboard/IntelligenceGraph';
import { ThreatMap } from '@/components/dashboard/ThreatMap';
import { SystemHealthPanel } from '@/components/dashboard/SystemHealth';
import { LogViewer } from '@/components/dashboard/LogViewer';
import { CaseData } from '@/types/dashboard';
import {
  mockCases,
  mockGraphNodes,
  mockGraphLinks,
  mockSystemHealth,
  mockLogs,
  mockThreatLocations
} from '@/data/mockData';
import { useQuery } from '@tanstack/react-query';
import { fetchSystemHealth } from '@/services/api';

const Index = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCase, setSelectedCase] = useState<CaseData | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Fetch real system health
  const { data: systemHealth, isLoading: healthLoading } = useQuery({
    queryKey: ['systemHealth'],
    queryFn: fetchSystemHealth,
    refetchInterval: 5000 // Poll every 5s
  });

  const filteredCases = useMemo(() => {
    if (!searchQuery) return mockCases;
    const query = searchQuery.toLowerCase();
    return mockCases.filter(
      c =>
        c.caseNumber.toLowerCase().includes(query) ||
        c.title.toLowerCase().includes(query) ||
        c.scammerPhone?.toLowerCase().includes(query) ||
        c.scammerEmail?.toLowerCase().includes(query) ||
        c.victimName.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const handleSelectCase = (caseData: CaseData) => {
    setSelectedCase(caseData);
    setIsDetailOpen(true);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background cyber-grid">
        <DashboardSidebar />

        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center border-b border-border bg-card/50 backdrop-blur-sm">
            <SidebarTrigger className="ml-4" />
            <div className="flex-1">
              <DashboardHeader searchQuery={searchQuery} onSearchChange={setSearchQuery} />
            </div>
          </div>

          <main className="flex-1 p-6 overflow-auto scrollbar-cyber">
            <div className="max-w-[1800px] mx-auto space-y-6">
              {/* Stats Row */}
              <StatsCards cases={mockCases} />

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Cases Table - 2 columns */}
                <div className="lg:col-span-2">
                  <CasesTable cases={filteredCases} onSelectCase={handleSelectCase} />
                </div>

                {/* System Health */}
                <div>
                  <SystemHealthPanel systems={systemHealth || mockSystemHealth} />
                </div>
              </div>

              {/* Graph and Map Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <IntelligenceGraph
                  nodes={mockGraphNodes}
                  links={mockGraphLinks}
                />
                <ThreatMap locations={mockThreatLocations} />
              </div>

              {/* Logs */}
              <div className="h-[300px]">
                <LogViewer logs={mockLogs} />
              </div>
            </div>
          </main>
        </div>

        <CaseDetailModal
          caseData={selectedCase}
          open={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
        />
      </div>
    </SidebarProvider>
  );
};

export default Index;
