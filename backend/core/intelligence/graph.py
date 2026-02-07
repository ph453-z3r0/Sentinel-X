"""
Graph Analytics Engine for SENTINEL X
Handles data ingestion into Neo4j and traversal algorithms.
"""
from typing import Dict, Any, List, Optional
from db.neo4j import neo4j_manager
from models.evidence import Incident, ScamType

class GraphAnalyzer:
    """
    Manages Graph operations: Ingestion and Analysis
    """
    
    @staticmethod
    async def ingest_incident(incident: Incident, submission_data: Dict[str, Any]):
        """
        Ingest an incident into the graph, creating nodes and relationships.
        Map:
          Incident (Node)
          Reporter (User Node)
          Suspect (Phone/URL Nodes)
          Device (Device Node)
        """
        if not neo4j_manager.driver:
            print("Graph ingestion skipped: Neo4j not connected")
            return

        # 1. Create Incident Node
        incident_props = {
            "id": incident.id,
            "title": incident.title,
            "scam_type": incident.scam_type.value,
            "severity": incident.severity,
            "risk_score": incident.risk_score,
            "timestamp": incident.occurred_at.isoformat()
        }
        
        # Merge Incident to avoid duplicates (though IDs are unique)
        query_incident = """
        MERGE (i:Incident {id: $id})
        SET i += $props
        RETURN elementId(i) as eid
        """
        await neo4j_manager.execute_query(query_incident, {"id": incident.id, "props": incident_props})
        
        # 2. Extract Entities
        phones = submission_data.get("phone_numbers", [])
        urls = submission_data.get("urls", [])
        
        # 3. Create & Link Suspect Nodes (Phone Numbers)
        for phone in phones:
            query_phone = """
            MERGE (p:Phone {number: $phone})
            WITH p
            MATCH (i:Incident {id: $incident_id})
            MERGE (p)-[:USED_IN]->(i)
            """
            await neo4j_manager.execute_query(query_phone, {"phone": phone, "incident_id": incident.id})
            
        # 4. Create & Link URL Nodes
        for url in urls:
            clean_url = str(url) # Ensure string
            query_url = """
            MERGE (u:URL {address: $url})
            WITH u
            MATCH (i:Incident {id: $incident_id})
            MERGE (u)-[:USED_IN]->(i)
            """
            await neo4j_manager.execute_query(query_url, {"url": clean_url, "incident_id": incident.id})
            
        # 5. Link Device Metadata (Fingerprinting Reporters)
        # If we had a persistent 'reporter_id', we would link that.
        # For now, we can link Device ID if available.
        device_id = submission_data.get("device_metadata", {}).get("device_id")
        if device_id:
             query_device = """
             MERGE (d:Device {device_id: $did})
             WITH d
             MATCH (i:Incident {id: $incident_id})
             MERGE (i)-[:REPORTED_FROM]->(d)
             """
             await neo4j_manager.execute_query(query_device, {"did": device_id, "incident_id": incident.id})
             
        print(f"✓ Graph Ingestion complete for Incident {incident.id}")

    async def ingest_evidence(evidence: Any):
        """
        Ingest an evidence item into the graph.
        """
        if not neo4j_manager.driver:
            return

        # Create Evidence Node
        query = """
        MERGE (e:Evidence {id: $id})
        SET e.type = $type, 
            e.filename = $filename,
            e.hash = $hash
        WITH e
        MATCH (i:Incident {id: $incident_id})
        MERGE (e)-[:BELONGS_TO]->(i)
        """
        
        await neo4j_manager.execute_query(query, {
            "id": evidence.id,
            "type": evidence.evidence_type,
            "filename": evidence.name,
            "hash": evidence.hash_sha256,
            "incident_id": evidence.incident_id
        })
        print(f"✓ Evidence {evidence.id} ingested into Graph")

    @staticmethod
    async def find_related_incidents(value: str) -> List[Dict[str, Any]]:
        """
        Find all incidents linked to a specific Phone or URL.
        """
        if not neo4j_manager.driver:
            return []
            
        query = """
        MATCH (n)-[:USED_IN]->(i:Incident)
        WHERE n.number = $value OR n.address = $value
        RETURN i.id as incident_id, i.scam_type as scam_type, i.timestamp as occurred_at
        ORDER BY i.timestamp DESC
        """
        results = await neo4j_manager.execute_query(query, {"value": value})
        return results

    @staticmethod
    async def get_syndicate_score(value: str) -> float:
        """
        Calculate a 'Syndicate Score' based on node centrality.
        Higher score = Central node in many frauds.
        """
        if not neo4j_manager.driver:
            return 0.0
            
        # Count connected incidents
        query = """
        MATCH (n)-[:USED_IN]->(i:Incident)
        WHERE n.number = $value OR n.address = $value
        RETURN count(i) as incident_count
        """
        results = await neo4j_manager.execute_query(query, {"value": value})
        if not results:
            return 0.0
            
        count = results[0]["incident_count"]
        # Basic scoring logic: normalized
        return min(count * 10.0, 100.0)
