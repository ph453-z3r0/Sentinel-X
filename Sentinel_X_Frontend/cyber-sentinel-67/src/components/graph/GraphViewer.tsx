import { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { GraphNode, GraphEdge } from "@/types/threat";
import { ThreatBadge } from "@/components/ui/ThreatBadge";
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Move,
  X 
} from "lucide-react";
import { cn } from "@/lib/utils";

interface GraphViewerProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onNodeSelect?: (node: GraphNode) => void;
}

export function GraphViewer({ nodes, edges, onNodeSelect }: GraphViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  const getNodeColor = (node: GraphNode) => {
    switch (node.severity) {
      case 'CRITICAL': return '#ff0040';
      case 'HIGH': return '#f97316';
      case 'MEDIUM': return '#f59e0b';
      case 'LOW': return '#22c55e';
    }
  };

  const getNodeIcon = (type: GraphNode['type']) => {
    switch (type) {
      case 'ip': return '🌐';
      case 'domain': return '🔗';
      case 'malware': return '🦠';
      case 'campaign': return '⚔️';
      case 'actor': return '👤';
    }
  };

  const handleNodeClick = (node: GraphNode) => {
    setSelectedNode(node);
    onNodeSelect?.(node);
  };

  return (
    <div className="relative h-full w-full">
      {/* Controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <button 
          onClick={() => setScale(s => Math.min(s + 0.2, 2))}
          className="p-2 rounded-lg glass-card hover:bg-secondary transition-colors"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button 
          onClick={() => setScale(s => Math.max(s - 0.2, 0.5))}
          className="p-2 rounded-lg glass-card hover:bg-secondary transition-colors"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <button className="p-2 rounded-lg glass-card hover:bg-secondary transition-colors">
          <Maximize2 className="w-5 h-5" />
        </button>
      </div>

      {/* Graph Canvas */}
      <div 
        ref={containerRef}
        className="w-full h-full overflow-auto touch-pan-x touch-pan-y"
      >
        <svg 
          width="800" 
          height="600" 
          className="mx-auto"
          style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}
        >
          {/* Edges */}
          {edges.map((edge) => {
            const sourceNode = nodes.find(n => n.id === edge.source);
            const targetNode = nodes.find(n => n.id === edge.target);
            if (!sourceNode || !targetNode) return null;

            return (
              <g key={edge.id}>
                <line
                  x1={sourceNode.x || 0}
                  y1={sourceNode.y || 0}
                  x2={targetNode.x || 0}
                  y2={targetNode.y || 0}
                  stroke="hsl(185, 100%, 50%)"
                  strokeWidth="1"
                  strokeOpacity="0.3"
                  strokeDasharray="5,5"
                />
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => (
            <g 
              key={node.id}
              transform={`translate(${node.x || 0}, ${node.y || 0})`}
              onClick={() => handleNodeClick(node)}
              className="cursor-pointer"
            >
              {/* Glow effect */}
              <circle
                r="35"
                fill={getNodeColor(node)}
                opacity="0.2"
                className={cn(
                  node.severity === 'CRITICAL' && "animate-pulse"
                )}
              />
              {/* Node circle */}
              <circle
                r="25"
                fill="hsl(240, 8%, 12%)"
                stroke={getNodeColor(node)}
                strokeWidth="2"
              />
              {/* Icon */}
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="16"
              >
                {getNodeIcon(node.type)}
              </text>
              {/* Label */}
              <text
                y="40"
                textAnchor="middle"
                fill="hsl(200, 20%, 95%)"
                fontSize="10"
                fontFamily="JetBrains Mono"
              >
                {node.label.length > 15 ? node.label.slice(0, 15) + '...' : node.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Node Detail Panel */}
      {selectedNode && (
        <div className="absolute bottom-0 left-0 right-0 animate-slide-up">
          <GlassCard className="mx-4 mb-4 p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{getNodeIcon(selectedNode.type)}</span>
                  <ThreatBadge severity={selectedNode.severity} size="sm" />
                </div>
                <h3 className="font-semibold">{selectedNode.label}</h3>
                <p className="text-xs text-muted-foreground uppercase">{selectedNode.type}</p>
              </div>
              <button 
                onClick={() => setSelectedNode(null)}
                className="p-1 rounded hover:bg-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex gap-2">
              <button className="flex-1 py-2 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
                Investigate
              </button>
              <button className="flex-1 py-2 px-4 rounded-lg bg-secondary text-foreground text-sm font-medium">
                Isolate Graph
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
