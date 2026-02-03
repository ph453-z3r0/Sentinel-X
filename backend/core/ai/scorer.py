"""
Risk Scoring Engine
Calculates risk scores based on evidence and classification.
"""
from typing import Dict, Any

class RiskScorer:
    """
    Calculates risk score (0-100) and severity.
    """
    
    @staticmethod
    def calculate_score(
        classification_confidence: int, 
        evidence_count: int, 
        has_financial_keywords: bool,
        is_osint_flagged: bool = False,
        syndicate_count: int = 0
    ) -> Dict[str, Any]:
        """
        Returns {score, severity, trend}
        """
        base_score = classification_confidence
        
        if evidence_count > 1:
            base_score += 10
            
        if has_financial_keywords:
            base_score += 15
            
        # Intelligence Boosters
        if is_osint_flagged:
            base_score += 25  # High risk if known scammer
            
        if syndicate_count > 0:
            base_score += min(syndicate_count * 10, 30) # +10 per linked case, max 30
            
        # Cap at 100
        final_score = min(base_score, 100)
        
        severity = "Low"
        if final_score > 80:
            severity = "Critical"
        elif final_score > 50:
            severity = "High"
        elif final_score > 20:
            severity = "Medium"
            
        return {
            "score": final_score,
            "severity": severity,
            "trend": "rising" if syndicate_count > 0 else "stable"
        }
