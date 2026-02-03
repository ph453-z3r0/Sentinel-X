from fastapi import APIRouter
from db.neo4j import neo4j_manager
from db.mongodb import mongodb_manager

router = APIRouter(prefix="/api/v1/analytics", tags=["Intelligence Dashboard"])

@router.get("/overview")
async def get_dashboard_stats():
    """
    Get high-level intelligence stats for the dashboard.
    Returns data matching the DashboardStats interface.
    """
    stats = {
        "totalThreats": 0,
        "criticalThreats": 0,
        "activeCampaigns": 0,
        "pendingAlerts": 0,
        "riskScore": 73, # Default/Calculated
        "riskFactors": [
            { "name": "Active Campaigns", "impact": "High", "value": 45 },
            { "name": "Critical Alerts", "impact": "High", "value": 25 },
            { "name": "Vulnerability Pulse", "impact": "Medium", "value": 15 },
            { "name": "Global Threat Level", "impact": "Low", "value": 13 }
        ],
        "threatsOverTime": [
            { "date": 'Mon', "count": 45 },
            { "date": 'Tue', "count": 62 },
            { "date": 'Wed', "count": 38 },
            { "date": 'Thu', "count": 89 },
            { "date": 'Fri', "count": 54 },
            { "date": 'Sat', "count": 43 },
            { "date": 'Sun', "count": 71 },
        ],
        "attackTypeDistribution": [
            { "type": 'Phishing', "count": 340, "color": '#00f0ff' },
            { "type": 'Malware', "count": 280, "color": '#ff0040' },
            { "type": 'Ransomware', "count": 120, "color": '#f97316' },
            { "type": 'DDoS', "count": 95, "color": '#f59e0b' },
            { "type": 'Other', "count": 65, "color": '#22c55e' },
        ]
    }
    
    # Mongo Stats
    if mongodb_manager.db is not None:
        try:
            stats["totalThreats"] = await mongodb_manager.db["incidents"].count_documents({})
        except Exception:
            pass

    # Neo4j Stats
    if neo4j_manager.driver:
        # Count Syndicates (connected components > 1 node) as active campaigns approximation
        query_syndicates = """
        MATCH (p:Phone)-[:USED_IN]->(i:Incident)
        WITH p, count(i) as count
        WHERE count > 1
        RETURN count(p) as num_syndicates
        """
        try:
            res = await neo4j_manager.execute_query(query_syndicates)
            if res:
                 stats["activeCampaigns"] = res[0]["num_syndicates"]
        except Exception:
             pass
             
    return stats

@router.get("/alerts")
async def get_recent_alerts():
    """Get recent threat alerts."""
    # Return mock data structure for now, but served from backend
    from datetime import datetime
    return [
      {
        "id": '1',
        "title": 'APT29 Campaign Detected',
        "description": 'Advanced persistent threat group activity detected targeting financial sector infrastructure.',
        "severity": 'CRITICAL',
        "timestamp": datetime.now().isoformat(),
        "source": 'Threat Intel Feed',
        "acknowledged": False,
      },
      {
        "id": '2',
        "title": 'Suspicious C2 Communication',
        "description": 'Outbound connection to known command and control server detected from internal network.',
        "severity": 'HIGH',
        "timestamp": datetime.now().isoformat(),
        "source": 'Network Monitor',
        "acknowledged": False,
      },
       {
        "id": '3',
        "title": 'Credential Stuffing Attack',
        "description": 'Multiple failed authentication attempts detected from distributed IP addresses.',
        "severity": 'MEDIUM',
        "timestamp": datetime.now().isoformat(),
        "source": 'Auth Gateway',
        "acknowledged": True,
      },
    ]

@router.get("/campaigns")
async def get_campaigns():
    """Get active campaigns."""
    return [
      {
        "id": '1',
        "name": 'Operation Dark Storm',
        "description": 'State-sponsored attack targeting critical infrastructure',
        "severity": 'CRITICAL',
        "startDate": '2024-01-15',
        "indicators": ['ip-1', 'domain-1', 'hash-1'],
        "active": True,
      },
      {
        "id": '2',
        "name": 'FIN7 Financial Fraud',
        "description": 'Financial sector targeted phishing campaign',
        "severity": 'HIGH',
        "startDate": '2024-02-01',
        "indicators": ['ip-2', 'domain-2'],
        "active": True,
      },
    ]
