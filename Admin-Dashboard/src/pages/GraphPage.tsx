import { useState } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { IntelligenceGraph } from '@/components/dashboard/IntelligenceGraph';
import { mockGraphNodes, mockGraphLinks, mockCases } from '@/data/mockData';
import { GraphNode, CaseData } from '@/types/dashboard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Network, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Download,
  Filter,
  Info,
  X,
  Phone,
  Mail,
  User,
  FileText
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

const GraphPage = () => {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [filterType, setFilterType] = useState<string | null>(null);

  const filteredNodes = filterType 
    ? mockGraphNodes.filter(n => n.type === filterType)
    : mockGraphNodes;

  const filteredLinks = mockGraphLinks.filter(link => {
    if (!filterType) return true;
    const sourceNode = mockGraphNodes.find(n => n.id === link.source);
    const targetNode = mockGraphNodes.find(n => n.id === link.target);
    return sourceNode?.type === filterType || targetNode?.type === filterType;
  });

  const handleNodeClick = (node: GraphNode) => {
    setSelectedNode(node);
    setIsSheetOpen(true);
  };

  const getRelatedCases = (node: GraphNode): CaseData[] => {
    if (node.type === 'case') {
      const caseNum = node.label;
      return mockCases.filter(c => c.caseNumber === caseNum);
    }
    // For scammers, find cases where scammer phone matches
    if (node.type === 'scammer') {
      return mockCases.filter(c => c.scammerPhone === node.label);
    }
    // For victims, find by name
    if (node.type === 'victim') {
      return mockCases.filter(c => c.victimName === node.label);
    }
    return [];
  };

  const getConnectedNodes = (node: GraphNode): GraphNode[] => {
    const connectedIds = new Set<string>();
    mockGraphLinks.forEach(link => {
      if (link.source === node.id) connectedIds.add(link.target);
      if (link.target === node.id) connectedIds.add(link.source);
    });
    return mockGraphNodes.filter(n => connectedIds.has(n.id));
  };

  const nodeTypeIcons = {
    scammer: Phone,
    victim: User,
    syndicate: Network,
    case: FileText,
  };

  const stats = {
    total: mockGraphNodes.length,
    scammers: mockGraphNodes.filter(n => n.type === 'scammer').length,
    victims: mockGraphNodes.filter(n => n.type === 'victim').length,
    syndicates: mockGraphNodes.filter(n => n.type === 'syndicate').length,
    cases: mockGraphNodes.filter(n => n.type === 'case').length,
    connections: mockGraphLinks.length,
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background cyber-grid">
        <DashboardSidebar />
        
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm px-6 flex items-center gap-4">
            <SidebarTrigger />
            <Network className="h-5 w-5 text-primary" />
            <div>
              <h1 className="text-lg font-bold">Intelligence Graph</h1>
              <p className="text-xs text-muted-foreground font-mono">
                {stats.total} nodes · {stats.connections} connections
              </p>
            </div>
            <div className="flex-1" />
            <div className="flex items-center gap-2">
              <Button 
                variant={filterType === 'scammer' ? 'secondary' : 'ghost'} 
                size="sm"
                onClick={() => setFilterType(filterType === 'scammer' ? null : 'scammer')}
              >
                <span className="w-2 h-2 rounded-full bg-destructive mr-2" />
                Scammers ({stats.scammers})
              </Button>
              <Button 
                variant={filterType === 'victim' ? 'secondary' : 'ghost'} 
                size="sm"
                onClick={() => setFilterType(filterType === 'victim' ? null : 'victim')}
              >
                <span className="w-2 h-2 rounded-full bg-blue-500 mr-2" />
                Victims ({stats.victims})
              </Button>
              <Button 
                variant={filterType === 'syndicate' ? 'secondary' : 'ghost'} 
                size="sm"
                onClick={() => setFilterType(filterType === 'syndicate' ? null : 'syndicate')}
              >
                <span className="w-2 h-2 rounded-full bg-purple-500 mr-2" />
                Syndicates ({stats.syndicates})
              </Button>
              <Button 
                variant={filterType === 'case' ? 'secondary' : 'ghost'} 
                size="sm"
                onClick={() => setFilterType(filterType === 'case' ? null : 'case')}
              >
                <span className="w-2 h-2 rounded-full bg-primary mr-2" />
                Cases ({stats.cases})
              </Button>
            </div>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </header>

          <main className="flex-1 p-6 overflow-hidden">
            <div className="h-full data-card-glow">
              <IntelligenceGraph 
                nodes={filteredNodes} 
                links={filteredLinks}
                onNodeClick={handleNodeClick}
              />
            </div>
          </main>
        </div>

        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetContent className="w-[400px] bg-card border-border">
            {selectedNode && (
              <>
                <SheetHeader>
                  <div className="flex items-center gap-2">
                    {(() => {
                      const Icon = nodeTypeIcons[selectedNode.type];
                      return <Icon className="h-5 w-5 text-primary" />;
                    })()}
                    <SheetTitle className="font-mono">{selectedNode.label}</SheetTitle>
                  </div>
                  <SheetDescription>
                    <Badge variant="outline" className="capitalize mt-2">
                      {selectedNode.type}
                    </Badge>
                    {selectedNode.threatLevel && (
                      <Badge 
                        variant="outline" 
                        className={`ml-2 threat-${selectedNode.threatLevel}`}
                      >
                        {selectedNode.threatLevel}
                      </Badge>
                    )}
                  </SheetDescription>
                </SheetHeader>

                <div className="mt-6 space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold text-muted-foreground mb-3">
                      CONNECTED NODES ({getConnectedNodes(selectedNode).length})
                    </h4>
                    <div className="space-y-2">
                      {getConnectedNodes(selectedNode).map(node => {
                        const Icon = nodeTypeIcons[node.type];
                        return (
                          <div 
                            key={node.id}
                            className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/50 cursor-pointer transition-colors"
                            onClick={() => setSelectedNode(node)}
                          >
                            <Icon className="h-4 w-4 text-muted-foreground" />
                            <span className="font-mono text-sm">{node.label}</span>
                            <Badge variant="outline" className="text-xs capitalize ml-auto">
                              {node.type}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-muted-foreground mb-3">
                      RELATED CASES ({getRelatedCases(selectedNode).length})
                    </h4>
                    <div className="space-y-2">
                      {getRelatedCases(selectedNode).map(caseData => (
                        <div 
                          key={caseData.id}
                          className="p-3 rounded-lg border border-border hover:border-primary/50 cursor-pointer transition-colors"
                        >
                          <p className="font-mono text-sm text-primary">{caseData.caseNumber}</p>
                          <p className="text-sm mt-1 text-muted-foreground truncate">{caseData.title}</p>
                        </div>
                      ))}
                      {getRelatedCases(selectedNode).length === 0 && (
                        <p className="text-sm text-muted-foreground">No directly related cases</p>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </SidebarProvider>
  );
};

export default GraphPage;
