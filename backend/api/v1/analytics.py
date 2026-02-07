from fastapi import APIRouter
from db.neo4j import neo4j_manager
from db.sqlite import db_manager
from datetime import datetime, timedelta
import collections

router = APIRouter(prefix="/api/v1/analytics", tags=["Intelligence Dashboard"])

@router.get("/overview")
async def get_dashboard_stats():
    """
    Get high-level intelligence stats for the dashboard.
    Returns real-time data from SQL and Graph DBs.
    """
    
    # 1. Get real counts from DB
    # Fetch all for aggregation (in prod, use optimized SQL count queries)
    incidents = await db_manager.find_many("incidents", {}, limit=10000)
    total_threats = len(incidents)
    
    critical_threats = len([i for i in incidents if i.get("severity", "").lower() in ["high", "critical"]])
    pending_alerts = len([i for i in incidents if i.get("status", "").lower() == "new"])
    
    # 2. Campaign Analysis (Graph)
    active_campaigns = 0
    if neo4j_manager.driver:
        # Define a "Campaign" as an entity (Phone/URL) linked to > 1 incident
        query_syndicates = """
        MATCH (n)-[:USED_IN]->(i:Incident)
        WITH n, count(i) as count
        WHERE count > 1
        RETURN count(n) as num_syndicates
        """
        try:
            res = await neo4j_manager.execute_query(query_syndicates)
            if res:
                active_campaigns = res[0]["num_syndicates"]
        except Exception as e:
            print(f"Graph Analytics Error: {e}")

    # 3. Calculate Risk Score (Real-time)
    risk_score = 0
    if total_threats > 0:
        # Base logic: Average risk score of all Active/New incidents
        active_incidents = [i for i in incidents if i.get("status", "").lower() != "resolved"]
        if active_incidents:
            total_active_risk = sum(i.get("risk_score", 0) for i in active_incidents)
            risk_score = min(99, int(total_active_risk / len(active_incidents)) + (active_campaigns * 5))
        else:
            risk_score = 10 # Baseline vigilance
            
    # 4. Generate Trend (Real Data)
    trend_days = 7
    threats_over_time = []
    today = datetime.now()
    
    # Count per day
    day_counts = collections.defaultdict(int)
    for inc in incidents:
        # Parse timestamp string from DB
        try:
            ts_str = inc.get("occurred_at")
            if isinstance(ts_str, str):
                ts = datetime.fromisoformat(ts_str.replace('Z', '+00:00'))
            else:
                ts = datetime.now()
                
            # Only count if within last 7 days
            if (today - ts).days < trend_days:
                day_key = ts.strftime("%a") # Mon, Tue
                day_counts[day_key] += 1
        except Exception:
            pass

    # Build array for chart (preserving 7 day order)
    for i in range(trend_days):
        day = today - timedelta(days=trend_days - 1 - i)
        day_str = day.strftime("%a")
        threats_over_time.append({
            "date": day_str,
            "count": day_counts.get(day_str, 0)
        })

    stats = {
        "totalThreats": total_threats,
        "criticalThreats": critical_threats,
        "activeCampaigns": active_campaigns,
        "pendingAlerts": pending_alerts,
        "riskScore": risk_score,
        "riskFactors": [
            { "name": "Active Campaigns", "impact": "High", "value": min(100, active_campaigns * 20) },
            { "name": "Critical Alerts", "impact": "High", "value": min(100, critical_threats * 10) },
            { "name": "Global Threat Level", "impact": "Medium", "value": risk_score },
        ],
        "threatsOverTime": threats_over_time,
        "attackTypeDistribution": [
            { "type": 'Phishing', "count": len([i for i in incidents if 'phish' in i.get('scam_type','').lower()]), "color": '#00f0ff' },
            { "type": 'Malware', "count": len([i for i in incidents if 'malware' in i.get('scam_type','').lower()]), "color": '#ff0040' },
            { "type": 'Ransomware', "count": len([i for i in incidents if 'ransom' in i.get('scam_type','').lower()]), "color": '#f97316' },
            { "type": 'Inv. Scam', "count": len([i for i in incidents if 'invest' in i.get('scam_type','').lower()]), "color": '#f59e0b' },
            { "type": 'Other', "count": len([i for i in incidents if i.get('scam_type') not in ['Phishing', 'Malware', 'Ransomware']]), "color": '#22c55e' },
        ]
    }
    
    return stats

@router.get("/alerts")
async def get_recent_alerts():
    """Get recent threat alerts (Real Incidents)."""
    
    # Fetch from DB
    incidents = await db_manager.find_many("incidents", {}, limit=50)
    
    alerts = []
    for inc in incidents:
        alerts.append({
            "id": inc.get("id"),
            "title": inc.get("title"),
            "description": inc.get("description"),
            "severity": inc.get("severity", "MEDIUM").upper(),
            "timestamp": inc.get("occurred_at"),
            "source": "Sentinel-AI",
            "acknowledged": inc.get("status") != "new",
        })
        
    # Sort by timestamp desc - handle None timestamps safely
    alerts.sort(key=lambda x: x["timestamp"] or "", reverse=True)
    return alerts[:10] # Top 10

@router.get("/campaigns")
async def get_campaigns():
    """Get active campaigns based on Real-time Graph Clusters."""
    campaigns = []
    
    if not neo4j_manager.driver:
        return [] # No connectivity found
        
    # Find "Syndicate Managers" - Entities linked to extensive fraud
    query = """
    MATCH (n)-[:USED_IN]->(i:Incident)
    WITH n, count(i) as incident_count, collect(i.scam_type) as types
    WHERE incident_count > 1
    RETURN 
        elementId(n) as id, 
        labels(n) as type, 
        n.number as phone, 
        n.address as url, 
        incident_count
    ORDER BY incident_count DESC
    LIMIT 5
    """
    
    try:
        results = await neo4j_manager.execute_query(query)
        for idx, row in enumerate(results):
            # Resolve name
            entity_name = row.get("phone") or row.get("url") or f"Unknown Entity {idx}"
            entity_type = row.get("type", ["Unknown"])[0]
            
            campaigns.append({
                "id": str(idx),
                "name": f"Syndicate: {entity_name}",
                "description": f"Identified {entity_type} linkage across {row['incident_count']} incidents.",
                "severity": "HIGH" if row['incident_count'] > 3 else "MEDIUM",
                "startDate": datetime.now().strftime("%Y-%m-%d"), # Could query earliest incident date
                "indicators": [entity_name],
                "active": True,
            })
    except Exception as e:
        print(f"Campaign Query Error: {e}")
        
    return campaigns
