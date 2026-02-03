"""
Evidence processor service for SENTINEL X
"""
from models.evidence import Evidence, EvidenceStatus
from db.mongodb import mongodb_manager
from db.redis import redis_manager
from db.neo4j import neo4j_manager
from typing import Dict, Any, Optional
import json
from datetime import datetime


class EvidenceProcessor:
    """Evidence processing service"""
    
    async def process(self, evidence: Evidence) -> Evidence:
        """Process and store evidence"""
        try:
            # Update status
            evidence.status = EvidenceStatus.PROCESSING
            
            # Store in MongoDB
            evidence_dict = evidence.dict()
            evidence_dict['created_at'] = evidence.created_at.isoformat()
            
            evidence_id = await mongodb_manager.insert_one("evidence", evidence_dict)
            
            if evidence_id:
                evidence.id = evidence_id
                
                # Cache in Redis
                cache_key = f"evidence:{evidence.case_id}:{evidence_id}"
                await redis_manager.set(
                    cache_key,
                    json.dumps(evidence_dict, default=str),
                    expire=3600
                )
                
                # Create graph node
                await neo4j_manager.create_node("Evidence", {
                    "id": evidence_id,
                    "case_id": evidence.case_id,
                    "name": evidence.name,
                    "hash": evidence.hash_sha256,
                    "type": evidence.evidence_type.value
                })
            
            evidence.status = EvidenceStatus.ANALYZED
            return evidence
            
        except Exception as e:
            print(f"Evidence processing error: {e}")
            evidence.status = EvidenceStatus.FAILED
            return evidence
    
    async def get_case_report(self, case_id: str) -> Optional[Dict[str, Any]]:
        """Get comprehensive case report"""
        try:
            # Get all evidence for case
            evidence_list = await mongodb_manager.find_many(
                "evidence",
                {"case_id": case_id}
            )
            
            if not evidence_list:
                return None
            
            # Get graph relationships
            relationships = []
            for evidence in evidence_list:
                if evidence.get('id'):
                    rels = await neo4j_manager.find_relationships(evidence['id'])
                    relationships.extend(rels)
            
            return {
                "case_id": case_id,
                "evidence_count": len(evidence_list),
                "evidence": evidence_list,
                "relationships": relationships,
                "generated_at": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"Report generation error: {e}")
            return None


# Global evidence processor instance
evidence_processor = EvidenceProcessor()
