"""
Evidence & Incident API Routes
"""
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.encoders import jsonable_encoder
from typing import Optional, List
import uuid
import shutil
import os
from datetime import datetime

from models.evidence import (
    Evidence, Incident, EvidenceSubmission, 
    ScamType, EvidenceType, EvidenceStatus
)
from core.forensics.hasher import ForensicHasher
from core.ai.classifier import FraudClassifier
from core.ai.scorer import RiskScorer
from db import mongodb_manager

router = APIRouter(prefix="/api/v1", tags=["Evidence & Incidents"])

UPLOAD_DIR = "/home/ph453/SENTINEL X/backend/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("/cases", response_model=List[Incident])
async def list_cases():
    """List recent fraud cases"""
    try:
        if mongodb_manager.db is None:
            return []
        
        # Fetch from MongoDB
        raw_cases = await mongodb_manager.find_many("incidents", {}, limit=50)
        
        # Convert _id to id if needed (or rely on id field)
        cases = []
        for c in raw_cases:
            if "_id" in c:
                del c["_id"]
            cases.append(Incident(**c))
        return cases
    except Exception:
        error_msg = traceback.format_exc()
        print(error_msg)
        raise HTTPException(status_code=500, detail=error_msg)

import traceback

from core.intelligence.graph import GraphAnalyzer
from core.intelligence.osint import osint_collector
import asyncio

@router.post("/report", response_model=Incident)
async def submit_report(submission: EvidenceSubmission, background_tasks: BackgroundTasks):
    """
    Submit a new fraud report (JSON data).
    """
    try:
        incident_id = str(uuid.uuid4())
        
        # 1. AI Classification (Text)
        combined_text = f"{submission.description or ''} {' '.join(submission.text_evidence)}"
        attack_type, confidence = FraudClassifier.classify_text(combined_text)
        
        # 2. Intelligence: OSINT & Graph Lookup (Parallel for speed)
        # Check first phone number for OSINT (MVP)
        is_osint_flagged = False
        syndicate_count = 0
        
        if submission.phone_numbers:
            target_phone = submission.phone_numbers[0]
            # Parallel Execution
            osint_result, linked_cases = await asyncio.gather(
                osint_collector.get_reputation(target_phone, "phone"),
                GraphAnalyzer.find_related_incidents(target_phone)
            )
            
            if osint_result.get("risk_score", 0) > 50:
                is_osint_flagged = True
            
            syndicate_count = len(linked_cases)
            
        # 3. Risk Scoring (Enhanced)
        risk_data = RiskScorer.calculate_score(
            classification_confidence=confidence,
            evidence_count=len(submission.text_evidence) + len(submission.urls) + len(submission.phone_numbers),
            has_financial_keywords="bank" in combined_text.lower() or "upi" in combined_text.lower(),
            is_osint_flagged=is_osint_flagged,
            syndicate_count=syndicate_count
        )
        
        # 4. Create Incident
        incident = Incident(
            id=incident_id,
            title=f"Reported {submission.scam_type.value}",
            scam_type=submission.scam_type,
            description=submission.description,
            occurred_at=submission.timestamp or datetime.utcnow(),
            device_metadata=submission.device_metadata,
            status="new",
            risk_score=risk_data["score"],
            severity=risk_data["severity"]
        )
        
        # 5. Persist
        if mongodb_manager.db is not None:
            try:
                await mongodb_manager.insert_one("incidents", jsonable_encoder(incident))
            except Exception as e:
                print(f"DB Insert Error: {e}")
                
        # 6. Background: Graph Ingestion
        # Pass data as dict to avoid Pydantic serialization issues in threading if any
        submission_dict = submission.dict()
        background_tasks.add_task(GraphAnalyzer.ingest_incident, incident, submission_dict)
            
        return incident
    except Exception:
        error_msg = traceback.format_exc()
        print(error_msg)
        raise HTTPException(status_code=500, detail=error_msg)


@router.post("/upload-evidence", response_model=Evidence)
async def upload_evidence(
    incident_id: str = Form(...),
    description: Optional[str] = Form(None),
    file: UploadFile = File(...)
):
    """
    Upload evidence file (Image/Audio/Doc) for an incident.
    """
    evidence_id = str(uuid.uuid4())
    file_path = os.path.join(UPLOAD_DIR, f"{evidence_id}_{file.filename}")
    
    # 1. Save File
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # 2. Forensic Hashing
    sha256_hash = ForensicHasher.calculate_file_hash(file_path)
    fingerprint = ForensicHasher.generate_fingerprint(
        incident_id, sha256_hash, datetime.utcnow()
    )
    
    # 3. Create Evidence Record
    evidence = Evidence(
        id=evidence_id,
        incident_id=incident_id,
        evidence_type=EvidenceType.FILE,
        name=file.filename,
        description=description,
        file_path=file_path,
        hash_sha256=sha256_hash,
        fingerprint=fingerprint,
        status=EvidenceStatus.SECURED,
        metadata={"filename": file.filename, "content_type": file.content_type}
    )
    
    if mongodb_manager.db is not None:
        try:
            await mongodb_manager.insert_one("evidence", jsonable_encoder(evidence))
        except Exception as e:
            print(f"DB Insert Error: {e}")
            
    return evidence

@router.get("/incident/{incident_id}", response_model=Incident)
async def get_incident(incident_id: str):
    if mongodb_manager.db is None:
        raise HTTPException(status_code=503, detail="Database not available")
        
    data = await mongodb_manager.find_one("incidents", {"id": incident_id})
    if not data:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    if "_id" in data:
        del data["_id"]
    return Incident(**data)
