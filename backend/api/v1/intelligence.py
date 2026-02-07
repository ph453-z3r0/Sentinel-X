"""
Intelligence API endpoints for SENTINEL X
"""
from fastapi import APIRouter, HTTPException, status
from typing import Dict, Any, List
from models.evidence import Evidence, EvidenceAnalysis, LegacyEvidenceSubmission as EvidenceSubmission
from services.evidence_processor import evidence_processor
from services.threat_analyzer import threat_analyzer
import hashlib
import base64
from datetime import datetime

router = APIRouter(prefix="/api/v1/intelligence", tags=["Intelligence"])

from db import neo4j_manager, db_manager

@router.post("/incidents", status_code=status.HTTP_201_CREATED)
async def create_incident(incident: Dict[str, Any]):
    """
    Create a new incident (used by simulation)
    """
    try:
        # Ensure ID is present
        if "id" not in incident:
            import uuid
            incident["id"] = f"CASE-{datetime.utcnow().year}-{str(uuid.uuid4())[:8]}"
            
        # Insert into SQLite
        await db_manager.insert_one("incidents", incident)
        
        return {"status": "created", "id": incident["id"]}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create incident: {str(e)}"
        )

@router.get("/lookup", response_model=Dict[str, Any])
async def lookup_ioc(q: str):
    """
    Search specifically for an Indicator of Compromise (Phone, Email, IP, etc.)
    Returns connected graph data if found.
    """
    # Query handled by Neo4j Manager (uses Fallback if Driver is None)
    # No explicit driver check needed as manager handles it.
        
    query = """
    MATCH (n)
    WHERE n.value = $q OR n.phone = $q OR n.ip = $q
    OPTIONAL MATCH (n)-[r]-(m)
    RETURN n, collect(m) as connections, labels(n) as labels
    """
    
    try:
        # 1. Check Graph Database (Persistent Intelligence)
        results = await neo4j_manager.execute_query(query, {"q": q})
        
        # 2. Check Real-time OSINT (VirusTotal, Talos)
        from core.intelligence.osint import osint_collector
        import re
        
        # Determine format & Clean Input
        from urllib.parse import urlparse
        
        cleaned_q = q.strip()
        ioc_type = "unknown"
        
        # Check if it looks like a URL
        if "://" in cleaned_q or cleaned_q.startswith("www."):
            try:
                # Ensure protocol for parsing
                if not cleaned_q.startswith("http"):
                    parsed = urlparse(f"http://{cleaned_q}")
                else:
                    parsed = urlparse(cleaned_q)
                
                # If we have a netloc, use it as the domain/ip
                if parsed.netloc:
                    cleaned_q = parsed.netloc
                    # Strip port if present
                    if ":" in cleaned_q:
                        cleaned_q = cleaned_q.split(":")[0]
            except:
                pass

        if re.match(r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$", cleaned_q):
            ioc_type = "ip"
        elif re.match(r"^[a-fA-F0-9]{32,64}$", cleaned_q):
            ioc_type = "hash"
        elif "." in cleaned_q and "@" not in cleaned_q:
             ioc_type = "domain"
        
        # Use the cleaned/extracted IOC for the lookup
        real_time_data = await osint_collector.get_reputation(cleaned_q, ioc_type)

        if not results:
             # If not in graph but found in OSINT, return that
             if real_time_data.get("virustotal", {}).get("valid") or real_time_data.get("abuseipdb", {}).get("valid") or real_time_data.get("talos", {}).get("valid"):
                 # Calculate smarter risk score
                 vt_stats = real_time_data.get("virustotal", {})
                 malicious = vt_stats.get("malicious", 0)
                 suspicious = vt_stats.get("suspicious", 0)
                 
                 # Heuristic: 
                 # 0: Safe (0)
                 # 1-2: Suspicious/Noise (15-30) - Low Risk
                 # 3-5: Likely Malicious (50-70) - Medium/High
                 # 6+: Confirmed Malicious (80+) - Critical
                 
                 base_score = 0
                 if malicious > 0:
                     if malicious < 3:
                         base_score = 25 # Low/Medium (Suspicious)
                     elif malicious < 10:
                         base_score = 75 # High
                     else:
                         base_score = 95 # Critical
                 
                 return {
                     "found": True,
                     "type": ioc_type.upper(),
                     "value": q,
                     "risk_score": base_score,
                     "linked_incidents": 0,
                     "real_time_intelligence": real_time_data,
                     "message": "Found in External Intelligence"
                 }
             return {"found": False, "message": "No intelligence found"}
             
        node = results[0]["n"]
        labels = results[0]["labels"]
        connections = len(results[0]["connections"])
        
        return {
            "found": True,
            "type": labels[0] if labels else "Unknown",
            "value": node.get("value") or node.get("phone") or q,
            "risk_score": node.get("risk_score", 0),
            "linked_incidents": connections,
            "real_time_intelligence": real_time_data,
            "properties": dict(node)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/analyze", response_model=EvidenceAnalysis, status_code=status.HTTP_201_CREATED)
async def analyze_evidence(submission: EvidenceSubmission) -> EvidenceAnalysis:
    """
    Analyze submitted evidence using ML classification and OSINT
    """
    try:
        # Create evidence object
        evidence_data = submission.dict()
        
        # Calculate hash if file content provided
        if submission.file_content:
            try:
                file_bytes = base64.b64decode(submission.file_content)
                hash_sha256 = hashlib.sha256(file_bytes).hexdigest()
                hash_md5 = hashlib.md5(file_bytes).hexdigest()
                evidence_data['hash_sha256'] = hash_sha256
                evidence_data['hash_md5'] = hash_md5
                evidence_data['size_bytes'] = len(file_bytes)
            except Exception as e:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid file content: {str(e)}"
                )
        else:
            # Generate dummy hash for non-file evidence
            evidence_data['hash_sha256'] = hashlib.sha256(
                f"{submission.case_id}{submission.name}{datetime.utcnow()}".encode()
            ).hexdigest()
        
        # Remove file_content from evidence data
        evidence_data.pop('file_content', None)
        
        evidence = Evidence(**evidence_data)
        
        # Process evidence
        await evidence_processor.process(evidence)
        
        # Analyze for threats
        analysis = await threat_analyzer.analyze(evidence)
        
        return analysis
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis failed: {str(e)}"
        )


@router.get("/report/{case_id}", response_model=Dict[str, Any])
async def get_case_report(case_id: str) -> Dict[str, Any]:
    """
    Retrieve comprehensive report for a case
    """
    try:
        report = await evidence_processor.get_case_report(case_id)
        
        if not report:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Case {case_id} not found"
            )
        
        return report
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve report: {str(e)}"
        )


@router.post("/correlate", response_model=Dict[str, Any])
async def correlate_intelligence(data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Cross-reference intelligence data across cases
    """
    try:
        correlations = await threat_analyzer.correlate(data)
        return {
            "correlations": correlations,
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Correlation failed: {str(e)}"
        )


@router.get("/health")
async def health_check() -> Dict[str, str]:
    """
    Health check endpoint
    """
    return {
        "status": "healthy",
        "service": "intelligence",
        "timestamp": datetime.utcnow().isoformat()
    }
