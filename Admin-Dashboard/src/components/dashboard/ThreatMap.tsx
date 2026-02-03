import { useEffect, useRef, useState } from 'react';
import { MapPin, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ThreatLocation {
  lat: number;
  lng: number;
  intensity: number;
  city: string;
}

interface ThreatMapProps {
  locations: ThreatLocation[];
}

export function ThreatMap({ locations }: ThreatMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [hoveredLocation, setHoveredLocation] = useState<ThreatLocation | null>(null);

  // Simple mercator projection
  const project = (lat: number, lng: number, width: number, height: number) => {
    const x = ((lng + 180) / 360) * width;
    const latRad = (lat * Math.PI) / 180;
    const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
    const y = height / 2 - (mercN * height) / (2 * Math.PI);
    return { x, y };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Draw world background (simplified)
    ctx.fillStyle = 'hsl(222, 47%, 12%)';
    ctx.fillRect(0, 0, width, height);

    // Draw grid lines
    ctx.strokeStyle = 'hsl(222, 30%, 18%)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo((width / 10) * i, 0);
      ctx.lineTo((width / 10) * i, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, (height / 10) * i);
      ctx.lineTo(width, (height / 10) * i);
      ctx.stroke();
    }

    // Draw simplified continents outline (very basic)
    ctx.strokeStyle = 'hsl(222, 30%, 25%)';
    ctx.lineWidth = 1;
    
    // Draw heatmap if enabled
    if (showHeatmap) {
      locations.forEach(loc => {
        const { x, y } = project(loc.lat, loc.lng, width, height);
        const radius = 40 + loc.intensity * 30;
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `hsla(0, 84%, 60%, ${loc.intensity * 0.4})`);
        gradient.addColorStop(0.5, `hsla(38, 92%, 50%, ${loc.intensity * 0.2})`);
        gradient.addColorStop(1, 'transparent');
        
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      });
    }

    // Draw location markers
    locations.forEach(loc => {
      const { x, y } = project(loc.lat, loc.lng, width, height);
      const isHovered = hoveredLocation?.city === loc.city;
      
      // Pulse animation effect
      if (loc.intensity > 0.7) {
        ctx.beginPath();
        ctx.arc(x, y, 12 + Math.sin(Date.now() / 500) * 3, 0, Math.PI * 2);
        ctx.fillStyle = 'hsla(0, 84%, 60%, 0.2)';
        ctx.fill();
      }

      // Marker
      ctx.beginPath();
      ctx.arc(x, y, isHovered ? 8 : 6, 0, Math.PI * 2);
      
      const intensity = loc.intensity;
      let color = 'hsl(187, 100%, 50%)';
      if (intensity > 0.7) color = 'hsl(0, 84%, 60%)';
      else if (intensity > 0.5) color = 'hsl(38, 92%, 50%)';
      
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = isHovered ? '#fff' : color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label for hovered
      if (isHovered) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(loc.city, x, y - 14);
      }
    });
  }, [locations, showHeatmap, hoveredLocation]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const width = canvas.width;
    const height = canvas.height;

    const hovered = locations.find(loc => {
      const projected = project(loc.lat, loc.lng, width, height);
      const dx = projected.x - x;
      const dy = projected.y - y;
      return Math.sqrt(dx * dx + dy * dy) < 15;
    });

    setHoveredLocation(hovered || null);
    canvas.style.cursor = hovered ? 'pointer' : 'default';
  };

  return (
    <div className="data-card h-full flex flex-col">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Threat Map</h2>
          <p className="text-xs text-muted-foreground mt-1">{locations.length} active hotspots</p>
        </div>
        <Button
          variant={showHeatmap ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setShowHeatmap(!showHeatmap)}
        >
          <Layers className="h-4 w-4 mr-2" />
          Heatmap
        </Button>
      </div>
      <div className="flex-1 relative min-h-[250px]">
        <canvas
          ref={canvasRef}
          width={600}
          height={300}
          className="w-full h-full"
          onMouseMove={handleMouseMove}
        />
        {hoveredLocation && (
          <div className="absolute top-4 right-4 bg-card border border-border rounded-lg p-3 shadow-lg">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="font-medium">{hoveredLocation.city}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Threat intensity: {Math.round(hoveredLocation.intensity * 100)}%
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
