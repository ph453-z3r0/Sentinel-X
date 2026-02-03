import { useState } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { ThreatMap } from '@/components/dashboard/ThreatMap';
import { mockThreatLocations, mockCases } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Map, 
  Layers, 
  Filter,
  MapPin,
  TrendingUp,
  AlertTriangle,
  Clock
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const MapPage = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [showHeatmap, setShowHeatmap] = useState(true);

  const topHotspots = [...mockThreatLocations]
    .sort((a, b) => b.intensity - a.intensity)
    .slice(0, 5);

  const stats = {
    totalLocations: mockThreatLocations.length,
    highIntensity: mockThreatLocations.filter(l => l.intensity > 0.7).length,
    mediumIntensity: mockThreatLocations.filter(l => l.intensity > 0.4 && l.intensity <= 0.7).length,
    lowIntensity: mockThreatLocations.filter(l => l.intensity <= 0.4).length,
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background cyber-grid">
        <DashboardSidebar />
        
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm px-6 flex items-center gap-4">
            <SidebarTrigger />
            <Map className="h-5 w-5 text-primary" />
            <div>
              <h1 className="text-lg font-bold">Threat Map</h1>
              <p className="text-xs text-muted-foreground font-mono">
                Geospatial intelligence · {stats.totalLocations} active hotspots
              </p>
            </div>
            <div className="flex-1" />
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[140px]">
                <Clock className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24h">Last 24 hours</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              variant={showHeatmap ? 'secondary' : 'outline'} 
              size="sm"
              onClick={() => setShowHeatmap(!showHeatmap)}
            >
              <Layers className="h-4 w-4 mr-2" />
              Heatmap
            </Button>
          </header>

          <main className="flex-1 p-6 overflow-auto scrollbar-cyber">
            <div className="max-w-[1800px] mx-auto space-y-6">
              {/* Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="data-card p-4 border-l-4 border-l-primary">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-2xl font-bold font-mono">{stats.totalLocations}</p>
                      <p className="text-xs text-muted-foreground">Total Hotspots</p>
                    </div>
                  </div>
                </div>
                <div className="data-card p-4 border-l-4 border-l-destructive">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    <div>
                      <p className="text-2xl font-bold font-mono">{stats.highIntensity}</p>
                      <p className="text-xs text-muted-foreground">Critical Zones</p>
                    </div>
                  </div>
                </div>
                <div className="data-card p-4 border-l-4 border-l-warning">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-warning" />
                    <div>
                      <p className="text-2xl font-bold font-mono">{stats.mediumIntensity}</p>
                      <p className="text-xs text-muted-foreground">Elevated Risk</p>
                    </div>
                  </div>
                </div>
                <div className="data-card p-4 border-l-4 border-l-success">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-success" />
                    <div>
                      <p className="text-2xl font-bold font-mono">{stats.lowIntensity}</p>
                      <p className="text-xs text-muted-foreground">Low Activity</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Map and Hotspots */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3 h-[500px]">
                  <ThreatMap locations={mockThreatLocations} />
                </div>
                
                <div className="data-card">
                  <div className="p-4 border-b border-border">
                    <h3 className="font-semibold">Top Hotspots</h3>
                    <p className="text-xs text-muted-foreground mt-1">Ranked by threat intensity</p>
                  </div>
                  <div className="p-4 space-y-3">
                    {topHotspots.map((location, index) => (
                      <div 
                        key={location.city}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/50 transition-colors"
                      >
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          index === 0 ? 'bg-destructive text-destructive-foreground' :
                          index === 1 ? 'bg-warning text-warning-foreground' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {index + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{location.city}</p>
                          <p className="text-xs text-muted-foreground font-mono">
                            {Math.round(location.intensity * 100)}% intensity
                          </p>
                        </div>
                        <div className={`w-2 h-2 rounded-full ${
                          location.intensity > 0.7 ? 'bg-destructive' :
                          location.intensity > 0.5 ? 'bg-warning' : 'bg-primary'
                        }`} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Activity by Location */}
              <div className="data-card">
                <div className="p-4 border-b border-border">
                  <h3 className="font-semibold">Recent Activity by Location</h3>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {mockCases.filter(c => c.location).slice(0, 6).map(caseData => (
                      <div key={caseData.id} className="p-3 rounded-lg border border-border hover:border-primary/50 transition-colors cursor-pointer">
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium">{caseData.location?.city}, {caseData.location?.country}</span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{caseData.title}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="font-mono text-xs text-primary">{caseData.caseNumber}</span>
                          <Badge variant="outline" className={`text-[10px] threat-${caseData.threatLevel}`}>
                            {caseData.threatLevel}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default MapPage;
