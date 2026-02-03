"""
Threat analyzer service for SENTINEL X
"""
from models.evidence import Evidence, EvidenceAnalysis
from typing import Dict, Any, List
import random
from datetime import datetime


class ThreatAnalyzer:
    """Threat analysis service with ML classification"""
    
    async def analyze(self, evidence: Evidence) -> EvidenceAnalysis:
        """Analyze evidence for threats"""
        try:
            # Simulate ML classification
            threat_score = await self._classify_threat(evidence)
            
            # Determine classification
            if threat_score >= 0.8:
                classification = "CRITICAL"
            elif threat_score >= 0.6:
                classification = "HIGH"
            elif threat_score >= 0.4:
                classification = "MEDIUM"
            elif threat_score >= 0.2:
                classification = "LOW"
            else:
                classification = "BENIGN"
            
            # Generate indicators
            indicators = await self._extract_indicators(evidence)
            
            # Gather OSINT data
            osint_data = await self._gather_osint(evidence)
            
            # Generate recommendations
            recommendations = await self._generate_recommendations(
                classification, 
                indicators
            )
            
            return EvidenceAnalysis(
                evidence_id=evidence.id or "unknown",
                threat_score=threat_score,
                classification=classification,
                indicators=indicators,
                osint_data=osint_data,
                recommendations=recommendations
            )
            
        except Exception as e:
            print(f"Threat analysis error: {e}")
            # Return safe default
            return EvidenceAnalysis(
                evidence_id=evidence.id or "unknown",
                threat_score=0.0,
                classification="UNKNOWN",
                indicators=[],
                osint_data={},
                recommendations=["Manual review required"]
            )
    
    async def _classify_threat(self, evidence: Evidence) -> float:
        """ML-based threat classification (simulated)"""
        # Simulate ML model prediction
        # In production, this would use TensorFlow/PyTorch model
        
        score = 0.0
        
        # Check evidence type
        if evidence.evidence_type.value in ["malware", "network"]:
            score += 0.3
        
        # Check file size (very large or very small files)
        if evidence.size_bytes:
            if evidence.size_bytes > 10_000_000 or evidence.size_bytes < 1000:
                score += 0.2
        
        # Check metadata for suspicious indicators
        if evidence.metadata:
            suspicious_keywords = ["crack", "hack", "exploit", "payload", "shell"]
            for keyword in suspicious_keywords:
                if any(keyword in str(v).lower() for v in evidence.metadata.values()):
                    score += 0.1
        
        # Add some randomness to simulate ML uncertainty
        score += random.uniform(0, 0.3)
        
        return min(score, 1.0)
    
    async def _extract_indicators(self, evidence: Evidence) -> List[str]:
        """Extract indicators of compromise"""
        indicators = []
        
        # Hash-based indicators
        indicators.append(f"SHA256: {evidence.hash_sha256}")
        
        if evidence.hash_md5:
            indicators.append(f"MD5: {evidence.hash_md5}")
        
        # Type-based indicators
        indicators.append(f"Type: {evidence.evidence_type.value}")
        
        # Metadata indicators
        if evidence.metadata:
            for key, value in evidence.metadata.items():
                indicators.append(f"{key}: {value}")
        
        return indicators
    
    async def _gather_osint(self, evidence: Evidence) -> Dict[str, Any]:
        """Gather OSINT data (simulated)"""
        # In production, this would query VirusTotal, AlienVault, etc.
        return {
            "hash_reputation": "unknown",
            "known_malware_families": [],
            "threat_intel_hits": 0,
            "first_seen": datetime.utcnow().isoformat(),
            "last_seen": datetime.utcnow().isoformat()
        }
    
    async def _generate_recommendations(
        self, 
        classification: str, 
        indicators: List[str]
    ) -> List[str]:
        """Generate security recommendations"""
        recommendations = []
        
        if classification == "CRITICAL":
            recommendations.extend([
                "Immediate isolation recommended",
                "Full system forensic analysis required",
                "Notify incident response team",
                "Preserve all evidence for legal proceedings"
            ])
        elif classification == "HIGH":
            recommendations.extend([
                "Quarantine affected systems",
                "Conduct thorough investigation",
                "Review access logs and network traffic"
            ])
        elif classification == "MEDIUM":
            recommendations.extend([
                "Monitor for suspicious activity",
                "Review security policies",
                "Consider additional analysis"
            ])
        else:
            recommendations.append("Continue standard monitoring")
        
        return recommendations
    
    async def correlate(self, data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Correlate intelligence across cases"""
        # Simulated correlation
        return [
            {
                "type": "hash_match",
                "confidence": 0.95,
                "related_cases": ["CASE-2024-001", "CASE-2024-003"]
            }
        ]


# Global threat analyzer instance
threat_analyzer = ThreatAnalyzer()
