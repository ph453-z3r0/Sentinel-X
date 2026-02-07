import re
import random
from typing import List, Dict

class EnrichmentService:
    """
    Enrichment Layer for Sentinel-X.
    Generates OSINT Dorks, looks up infrastructure (Mock/Hybrid), and correlates data.
    """
    
    @staticmethod
    def enrich(extraction_data: dict) -> dict:
        enrichment = {
            "google_dorks": [],
            "infrastructure": {},
            "osint_findings": [],
            "risk_score": 0
        }
        
        # 1. Generate Google Dorks based on extracted text/metadata
        keywords = EnrichmentService._extract_keywords(extraction_data)
        enrichment["google_dorks"] = EnrichmentService._generate_dorks(keywords)
        
        # 2. Infrastructure Lookup (Mocked for Demo Reliability)
        enrichment["infrastructure"] = EnrichmentService._lookup_infrastructure(keywords)
        
        # 3. Web Intelligence (Simulated Findings)
        enrichment["osint_findings"] = EnrichmentService._simulate_web_findings(keywords)
        
        # 4. Calculate Basic Risk Score
        enrichment["risk_score"] = EnrichmentService._calculate_risk(enrichment)
        
        return enrichment

    @staticmethod
    def _extract_keywords(data: dict) -> List[str]:
        # Extract potential domains, IPs, or interesting terms from text
        text = data.get("extracted_text", "")
        # Simple regex for IPs and Domains
        ips = re.findall(r'\b(?:\d{1,3}\.){3}\d{1,3}\b', text)
        domains = re.findall(r'\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]\b', text.lower())
        
        return list(set(ips + domains))

    @staticmethod
    def _generate_dorks(keywords: List[str]) -> List[str]:
        dorks = []
        for kw in keywords:
            dorks.append(f'site:pastebin.com "{kw}"')
            dorks.append(f'filetype:pdf "{kw}"')
            dorks.append(f'intext:"{kw}" AND "password"')
        return dorks

    @staticmethod
    def _lookup_infrastructure(keywords: List[str]) -> Dict:
        # Mock Infra Data
        if not keywords:
            return {"status": "No indicators found"}
            
        target = keywords[0]
        return {
            "target": target,
            "hosting_provider": "DigitalOcean, LLC" if "10." not in target else "Private Network",
            "asn": "AS14061",
            "geo_location": {"country": "US", "city": "New York"},
            "abuse_score": random.randint(0, 100)
        }

    @staticmethod
    def _simulate_web_findings(keywords: List[str]) -> List[Dict]:
        if not keywords:
            return []
            
        return [
            {
                "source": "Pastebin Dump #8821",
                "url": "https://pastebin.com/raw/xxxx",
                "relevance": "High",
                "snippet": f"Found config referencing {keywords[0]}..."
            },
            {
                "source": "ThreatIntel Feed",
                "url": "https://otx.alienvault.com",
                "relevance": "Medium",
                "snippet": "Indicator flagged as C2 server."
            }
        ]

    @staticmethod
    def _calculate_risk(enrichment: dict) -> int:
        score = 0
        if enrichment["google_dorks"]: score += 10
        if enrichment["osint_findings"]: score += 40
        if enrichment["infrastructure"].get("abuse_score", 0) > 50: score += 30
        return min(100, score)

enrichment_service = EnrichmentService()
