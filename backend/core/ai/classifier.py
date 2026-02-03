"""
AI Fraud Classification Engine
Rule-based analysis for MVP.
"""
from typing import Dict, Tuple, Optional
import re
from models.evidence import ScamType

class FraudClassifier:
    """
    Classifies fraud based on text patterns and keywords.
    """
    
    PATTERNS = {
        ScamType.UPI_PHISHING: [
            r"upi pin", r"paytm kyc", r"bank account blocked", r"refund processed"
        ],
        ScamType.JOB_SCAM: [
            r"part time job", r"daily income", r"work from home", r"telegram task"
        ],
        ScamType.INVESTMENT_SCAM: [
            r"crypto investment", r"high return", r"double money", r"trading signal"
        ],
        ScamType.SEXTORTION: [
            r"video call", r"recording", r"leak your video", r"nude"
        ]
    }

    @staticmethod
    def classify_text(text: str) -> Tuple[str, int]:
        """
        Analyzes text and returns (attack_type, confidence_score)
        """
        text_lower = text.lower()
        
        best_match = None
        max_matches = 0
        
        for scam_type, keywords in FraudClassifier.PATTERNS.items():
            matches = sum(1 for k in keywords if k in text_lower)
            if matches > max_matches:
                max_matches = matches
                best_match = scam_type
        
        if best_match and max_matches > 0:
            # Simple linear confidence calculation
            confidence = min(60 + (max_matches * 10), 95)
            return best_match.value, confidence
            
        return "Unknown", 0

    @staticmethod
    def classify_url(url: str) -> Tuple[str, int]:
        """
        Basic URL analysis
        """
        suspicious_tlds = ['.xyz', '.top', '.info', '.club']
        url_lower = url.lower()
        
        if any(tld in url_lower for tld in suspicious_tlds):
            return "Suspicious Link", 80
            
        if "ngrok" in url_lower or "bit.ly" in url_lower:
             return "Suspicious Tunneling/Shortener", 70
             
        return "Safe", 10
