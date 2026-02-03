import { useState, useMemo } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { CasesTable } from '@/components/dashboard/CasesTable';
import { CaseDetailModal } from '@/components/dashboard/CaseDetailModal';
import { CaseData, ThreatLevel, CaseStatus } from '@/types/dashboard';
import { mockCases } from '@/data/mockData';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  Plus, 
  Download, 
  Upload,
  SlidersHorizontal,
  X
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const CasesPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCase, setSelectedCase] = useState<CaseData | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [threatFilter, setThreatFilter] = useState<ThreatLevel | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'threat' | 'case'>('date');

  const filteredCases = useMemo(() => {
    let filtered = mockCases;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        c =>
          c.caseNumber.toLowerCase().includes(query) ||
          c.title.toLowerCase().includes(query) ||
          c.scammerPhone?.toLowerCase().includes(query) ||
          c.scammerEmail?.toLowerCase().includes(query) ||
          c.victimName.toLowerCase().includes(query) ||
          c.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    if (threatFilter !== 'all') {
      filtered = filtered.filter(c => c.threatLevel === threatFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime();
        case 'threat':
          const threatOrder = { critical: 0, high: 1, medium: 2, low: 3 };
          return threatOrder[a.threatLevel] - threatOrder[b.threatLevel];
        case 'case':
          return a.caseNumber.localeCompare(b.caseNumber);
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchQuery, threatFilter, statusFilter, sortBy]);

  const handleSelectCase = (caseData: CaseData) => {
    setSelectedCase(caseData);
    setIsDetailOpen(true);
  };

  const clearFilters = () => {
    setThreatFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
  };

  const hasActiveFilters = threatFilter !== 'all' || statusFilter !== 'all' || searchQuery;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background cyber-grid">
        <DashboardSidebar />
        
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm px-6 flex items-center gap-4">
            <SidebarTrigger />
            <div>
              <h1 className="text-lg font-bold">Case Management</h1>
              <p className="text-xs text-muted-foreground font-mono">{filteredCases.length} of {mockCases.length} cases</p>
            </div>
            <div className="flex-1" />
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button size="sm" className="bg-primary text-primary-foreground">
              <Plus className="h-4 w-4 mr-2" />
              New Case
            </Button>
          </header>

          <main className="flex-1 p-6 overflow-auto scrollbar-cyber">
            <div className="max-w-[1800px] mx-auto space-y-6">
              {/* Filters Bar */}
              <div className="data-card p-4">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="relative flex-1 min-w-[250px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search cases, phones, emails, tags..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 bg-background/50 font-mono text-sm"
                    />
                  </div>

                  <Select value={threatFilter} onValueChange={(v) => setThreatFilter(v as ThreatLevel | 'all')}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Threat Level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Threats</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as CaseStatus | 'all')}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="investigating">Investigating</SelectItem>
                      <SelectItem value="escalated">Escalated</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                      <SelectItem value="false_positive">False Positive</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'date' | 'threat' | 'case')}>
                    <SelectTrigger className="w-[150px]">
                      <SlidersHorizontal className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date">Date (Newest)</SelectItem>
                      <SelectItem value="threat">Threat Level</SelectItem>
                      <SelectItem value="case">Case Number</SelectItem>
                    </SelectContent>
                  </Select>

                  {hasActiveFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      <X className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  )}
                </div>

                {hasActiveFilters && (
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
                    <span className="text-xs text-muted-foreground">Active filters:</span>
                    {searchQuery && (
                      <Badge variant="secondary" className="text-xs">
                        Search: "{searchQuery}"
                      </Badge>
                    )}
                    {threatFilter !== 'all' && (
                      <Badge variant="secondary" className="text-xs capitalize">
                        Threat: {threatFilter}
                      </Badge>
                    )}
                    {statusFilter !== 'all' && (
                      <Badge variant="secondary" className="text-xs capitalize">
                        Status: {statusFilter.replace('_', ' ')}
                      </Badge>
                    )}
                  </div>
                )}
              </div>

              {/* Cases Table */}
              <CasesTable cases={filteredCases} onSelectCase={handleSelectCase} />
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

export default CasesPage;
