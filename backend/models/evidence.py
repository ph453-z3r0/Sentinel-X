"""
Evidence data models for SENTINEL X
"""
from pydantic import BaseModel, Field, HttpUrl
from typing import Optional, Dict, Any, List
from datetime import datetime
from enum import Enum


class EvidenceType(str, Enum):
    """Evidence type enumeration"""
    FILE = "file"
    TEXT = "text"
    URL = "url"
    PHONE = "phone"
    OTHER = "other"


class ScamType(str, Enum):
    """Types of fraud/scams"""
    UPI_PHISHING = "UPI Phishing"
    KYC_FRAUD = "KYC Fraud"
    JOB_SCAM = "Job Scam"
    INVESTMENT_SCAM = "Investment Scam"
    SEXTORTION = "Sextortion"
    CUSTOMER_CARE_FRAUD = "Customer Care Fraud"
    MALWARE = "Malware"
    RANSOMWARE = "Ransomware"
    DDOS = "DDoS Attack"
    DATA_BREACH = "Data Breach"
    OTHER = "Other"

# Legacy classes for backward compatibility
class EvidenceAnalysis(BaseModel):
    """Evidence analysis result"""
    evidence_id: str
    threat_score: float = Field(ge=0.0, le=1.0)
    classification: str
    indicators: List[str] = Field(default_factory=list)
    osint_data: Dict[str, Any] = Field(default_factory=dict)
    graph_relationships: List[Dict[str, Any]] = Field(default_factory=list)
    recommendations: List[str] = Field(default_factory=list)
    analyzed_at: datetime = Field(default_factory=datetime.utcnow)

class LegacyEvidenceSubmission(BaseModel):
    """Legacy Evidence submission request"""
    case_id: str
    evidence_type: EvidenceType
    name: str
    description: Optional[str] = None
    file_content: Optional[str] = Field(None, description="Base64 encoded file content")
    metadata: Dict[str, Any] = Field(default_factory=dict)


class EvidenceStatus(str, Enum):
    """Evidence processing status"""
    PENDING = "pending"
    PROCESSING = "processing"
    SECURED = "secured"  # Hashed and stored
    ANALYZED = "analyzed"
    FAILED = "failed"


class Evidence(BaseModel):
    """
    Represents a single piece of evidence (File, Text, URL, etc.)
    """
    id: Optional[str] = None
    incident_id: str = Field(..., description="Parent Incident ID")
    evidence_type: EvidenceType
    description: Optional[str] = Field(None, description="Description of the evidence")
    filename: Optional[str] = Field(None, description="Original filename if applicable")
    content: Optional[str] = Field(None, description="Text content, URL, or Phone number")
    file_path: Optional[str] = Field(None, description="Path to stored file")
    
    # Forensic Data
    hash_sha256: Optional[str] = Field(None, description="SHA-256 hash of content/file")
    fingerprint: Optional[str] = Field(None, description="Forensic Fingerprint (Hash + Time + ID)")
    
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Exif, File headers, or Source info")
    
    # Origin & Geo Tagging
    origin_tags: Dict[str, Any] = Field(default_factory=dict, description="IP, User-Agent, Devices")
    geo_location: Dict[str, Any] = Field(default_factory=dict, description="Lat, Lon, City, Country")
    
    # Automated Pipeline Data
    extraction_data: Dict[str, Any] = Field(default_factory=dict, description="OCR, Strings, Headers")
    enrichment_data: Dict[str, Any] = Field(default_factory=dict, description="OSINT and Infrastructure data")
    ai_summary: Dict[str, Any] = Field(default_factory=dict, description="AI-generated report")
    
    status: EvidenceStatus = EvidenceStatus.PENDING
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class Incident(BaseModel):
    """
    Represents a Fraud Report / Incident
    """
    id: Optional[str] = None
    title: Optional[str] = None
    scam_type: ScamType
    description: Optional[str] = None
    
    # User Data (Anonymized preference?)
    reporter_id: Optional[str] = None 
    
    # Context
    occurred_at: datetime = Field(default_factory=datetime.utcnow)
    reported_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Device Metadata (for fraud scoring)
    device_metadata: Dict[str, Any] = Field(default_factory=dict)
    
    status: str = "new"  # new, investigating, closed
    risk_score: int = 0
    severity: str = "low"


class EvidenceSubmission(BaseModel):
    """
    DTO for submitting evidence via API
    """
    scam_type: ScamType
    description: Optional[str] = None
    text_evidence: List[str] = Field(default_factory=list)
    urls: List[HttpUrl] = Field(default_factory=list)
    phone_numbers: List[str] = Field(default_factory=list)
    device_metadata: Dict[str, Any] = Field(default_factory=dict)
    timestamp: Optional[datetime] = None
