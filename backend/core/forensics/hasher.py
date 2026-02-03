"""
Forensic Integrity Engine
Handles hashing, fingerprinting, and chain-of-custody for evidence.
"""
import hashlib
import json
from datetime import datetime
from typing import Dict, Any, Optional

class ForensicHasher:
    """
    Provides forensic-grade hashing and integrity verification.
    """
    
    @staticmethod
    def calculate_sha256(data: bytes) -> str:
        """Calculate SHA-256 hash of bytes"""
        return hashlib.sha256(data).hexdigest()
    
    @staticmethod
    def calculate_file_hash(file_path: str) -> str:
        """Calculate SHA-256 hash of a file"""
        sha256_hash = hashlib.sha256()
        with open(file_path, "rb") as f:
            for byte_block in iter(lambda: f.read(4096), b""):
                sha256_hash.update(byte_block)
        return sha256_hash.hexdigest()

    @staticmethod
    def generate_fingerprint(incident_id: str, evidence_hash: str, timestamp: datetime) -> str:
        """
        Creates a unique evidence fingerprint:
        SHA256(incident_id + evidence_hash + timestamp_iso)
        """
        raw_string = f"{incident_id}{evidence_hash}{timestamp.isoformat()}"
        return hashlib.sha256(raw_string.encode()).hexdigest()

    @staticmethod
    def verify_integrity(evidence_data: bytes, expected_hash: str) -> bool:
        """Verifies if data matches the expected hash"""
        current_hash = hashlib.sha256(evidence_data).hexdigest()
        return current_hash == expected_hash
