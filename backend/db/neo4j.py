"""
Neo4j connection manager for SENTINEL X with NetworkX Fallback
"""
from neo4j import AsyncGraphDatabase
from typing import Optional, Dict, Any, List
from config.settings import settings
import networkx as nx
import json
import os
import re

GRAPH_FILE = "graph_data.json"

class Neo4jManager:
    """Neo4j graph database manager with local file fallback"""
    
    def __init__(self):
        self.driver = None
        self.local_graph = nx.MultiDiGraph()
        self.use_fallback = False
        self._load_local_graph()
    
    def _load_local_graph(self):
        """Load local graph from JSON file"""
        if os.path.exists(GRAPH_FILE):
            try:
                with open(GRAPH_FILE, 'r') as f:
                    data = json.load(f)
                    self.local_graph = nx.node_link_graph(data)
                    print(f"✓ Loaded local graph: {self.local_graph.number_of_nodes()} nodes")
            except Exception as e:
                print(f"⚠ Failed to load local graph: {e}")
                
    def _save_local_graph(self):
        """Save local graph to JSON file"""
        try:
            data = nx.node_link_data(self.local_graph)
            with open(GRAPH_FILE, 'w') as f:
                json.dump(data, f)
        except Exception as e:
            print(f"⚠ Failed to save local graph: {e}")

    async def connect(self):
        """Establish Neo4j connection"""
        try:
            self.driver = AsyncGraphDatabase.driver(
                settings.NEO4J_URI,
                auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD)
            )
            # Test connection
            await self.driver.verify_connectivity()
            print("✓ Neo4j connected successfully")
            self.use_fallback = False
        except Exception as e:
            print(f"✗ Neo4j connection failed: {e}")
            print("  ⚠ Switching to Local Graph Mode (backed by graph_data.json)")
            self.use_fallback = True
            self.driver = None
            
            # Seed basic data if empty
            if self.local_graph.number_of_nodes() == 0:
                self._seed_demo_data()

    def _seed_demo_data(self):
        """Seed some demo data so the graph isn't empty"""
        # Node 1: Phone
        scammer = "node_1"
        self.local_graph.add_node(scammer, labels=["Phone"], value="+15550192834", phone="+15550192834", risk_score=85)
        
        # Node 2: Incident
        case = "node_2"
        self.local_graph.add_node(case, labels=["Incident"], id="CASE-2024-001", title="Phishing Report")
        
        # Link
        self.local_graph.add_edge(scammer, case, type="USED_IN")
        self._save_local_graph()

    async def disconnect(self):
        """Close Neo4j connection"""
        if self.driver:
            await self.driver.close()
            print("✓ Neo4j disconnected")
        
        if self.use_fallback:
            self._save_local_graph()
    
    async def execute_query(self, query: str, parameters: Optional[Dict[str, Any]] = None) -> List[Dict]:
        """Execute Cypher query (or emulate it on local graph)"""
        parameters = parameters or {}
        
        if self.driver:
            try:
                async with self.driver.session() as session:
                    result = await session.run(query, parameters)
                    records = await result.data()
                    return records
            except Exception as e:
                print(f"Neo4j query error: {e}")
                return []
        
        if self.use_fallback:
            return self._execute_fallback_query(query, parameters)
            
        return []

    def _execute_fallback_query(self, query: str, params: Dict[str, Any]) -> List[Dict]:
        """Simple Cypher emulation for NetworkX"""
        # 1. Lookup Query (from intelligence.py)
        # MATCH (n) WHERE n.value = $q OR n.phone = $q ...
        if "WHERE n.value = $q" in query or "n.phone = $q" in query:
            q = params.get("q")
            matches = []
            for node_id, data in self.local_graph.nodes(data=True):
                # Check for match in values
                if q and (str(data.get("value")) == q or str(data.get("phone")) == q or str(data.get("ip")) == q):
                    # Find connections
                    connections = []
                    for _, neighbor_id in self.local_graph.edges(node_id):
                        neighbor_data = self.local_graph.nodes[neighbor_id]
                        connections.append(dict(neighbor_data))
                    
                    matches.append({
                        "n": dict(data),
                        "labels": data.get("labels", ["Unknown"]),
                        "connections": connections
                    })
            return matches
            
        # 2. Count Active Campaigns (analytics.py)
        # MATCH (p:Phone)-[:USED_IN]->(i:Incident) ...
        if "MATCH (p:Phone)" in query and "count(p)" in query:
             # Basic count emulator
             count = 0
             for u, v, k, d in self.local_graph.edges(data=True, keys=True):
                 u_labels = self.local_graph.nodes[u].get("labels", [])
                 v_labels = self.local_graph.nodes[v].get("labels", [])
                 if "Phone" in u_labels and "Incident" in v_labels:
                     count += 1
             return [{"num_syndicates": count }]

        return []
    
    async def create_node(self, label: str, properties: Dict[str, Any]) -> Optional[str]:
        """Create a node"""
        if self.driver:
            query = f"CREATE (n:{label} $props) RETURN elementId(n) as id"
            result = await self.execute_query(query, {"props": properties})
            return result[0]["id"] if result else None
            
        # Fallback
        import uuid
        node_id = str(uuid.uuid4())
        properties["labels"] = [label]
        self.local_graph.add_node(node_id, **properties)
        self._save_local_graph()
        return node_id
    
    async def create_relationship(self, from_id: str, to_id: str, rel_type: str, properties: Optional[Dict] = None):
        """Create relationship"""
        if self.driver:
            return await super().create_relationship(from_id, to_id, rel_type, properties) # Recursive logic in original file was manual query, but okay to use execute_query from above
            
        # Fallback
        if self.local_graph.has_node(from_id) and self.local_graph.has_node(to_id):
            self.local_graph.add_edge(from_id, to_id, type=rel_type, **(properties or {}))
            self._save_local_graph()
            return [{"r": properties}]
        return []

    async def find_relationships(self, node_id: str, depth: int = 1) -> List[Dict]:
        """Find relationships"""
        if self.driver:
            return await self.execute_query("...", {"node_id": node_id})
            
        # Fallback (Depth 1 only for simplicity)
        path = []
        if self.local_graph.has_node(node_id):
             for _, neighbor in self.local_graph.edges(node_id):
                  path.append({"node": self.local_graph.nodes[neighbor]})
        return path


# Global Neo4j manager instance
neo4j_manager = Neo4jManager()
