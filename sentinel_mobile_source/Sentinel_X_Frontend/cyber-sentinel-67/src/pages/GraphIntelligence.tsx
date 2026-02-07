import { useState } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { GraphViewer } from "@/components/graph/GraphViewer";
import { GraphNode, GraphEdge } from "@/types/threat";

const emptyNodes: GraphNode[] = [];
const emptyEdges: GraphEdge[] = [];

export default function GraphIntelligence() {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  return (
    <PageContainer
      title="Graph Intel"
      subtitle="Threat Network Visualization"
      noPadding
    >
      <div className="h-[calc(100vh-140px)]">
        <GraphViewer
          nodes={emptyNodes}
          edges={emptyEdges}
          onNodeSelect={setSelectedNode}
        />
      </div>
    </PageContainer>
  );
}
