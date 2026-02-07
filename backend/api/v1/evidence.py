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
from core.blockchain.ledger import blockchain_ledger

from db import db_manager

router = APIRouter(prefix="/api/v1/evidence", tags=["Evidence & Incidents"])

UPLOAD_DIR = "/home/ph453/SENTINEL_X/backend/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("/cases", response_model=List[Incident])
async def list_cases():
    """List recent fraud cases"""
    try:
        # Fetch from DB
        raw_cases = await db_manager.find_many("incidents", {}, limit=50)
        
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
        try:
            await db_manager.insert_one("incidents", jsonable_encoder(incident))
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


@router.get("/", response_model=List[Evidence])
async def list_evidence():
    """List all secured evidence"""
    try:
        raw_evidence = await db_manager.find_many("evidence", {}, limit=100)
        evidence_list = []
        for e in raw_evidence:
            if "_id" in e:
                del e["_id"]
            evidence_list.append(Evidence(**e))
        return evidence_list
    except Exception:
        error_msg = traceback.format_exc()
        print(error_msg)
        raise HTTPException(status_code=500, detail=error_msg)

from fastapi.responses import RedirectResponse

@router.get("/{evidence_id}", response_model=Evidence)
async def get_evidence(evidence_id: str):
    """Get single evidence details"""
    data = await db_manager.find_one("evidence", {"id": evidence_id})
    if not data:
        raise HTTPException(status_code=404, detail="Evidence not found")
    
    if "_id" in data:
        del data["_id"]
    return Evidence(**data)

@router.get("/{evidence_id}/download")
async def download_evidence(evidence_id: str):
    """Get download URL for evidence"""
    data = await db_manager.find_one("evidence", {"id": evidence_id})
    if not data:
        raise HTTPException(status_code=404, detail="Evidence not found")
    
    # Extract filename from path or construct it
    # Stored path: /.../backend/uploads/uuid_filename
    basename = os.path.basename(data["file_path"])
    
    # Redirect to static mount
    # Assuming API is at /api/v1/..., and static is at /uploads
    # We need to render the full URL or relative to root.
    # Since this is an API call, a redirect to "/uploads/..." works if on same domain.
    return RedirectResponse(url=f"/uploads/{basename}")

@router.post("/upload", response_model=Evidence)
async def upload_evidence(
    background_tasks: BackgroundTasks,
    incident_id: str = Form(...),
    description: Optional[str] = Form(None),
    file: UploadFile = File(...)
):
    """
    Upload evidence file (Image/Audio/Doc) for an incident.
    """
    print(f"Received upload request for incident: {incident_id}")
    print(f"File: {file.filename}, Content-Type: {file.content_type}")
    print(f"Description: {description}")
    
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
        filename=file.filename,
        description=description,
        file_path=file_path,
        hash_sha256=sha256_hash,
        fingerprint=fingerprint,
        status=EvidenceStatus.SECURED,
        metadata={"filename": file.filename, "content_type": file.content_type}
    )
    
    try:
        await db_manager.insert_one("evidence", jsonable_encoder(evidence))
    except Exception as e:
        print(f"DB Insert Error: {e}")
            
    # 4. Blockchain Recording
    try:
        blockchain_ledger.record_evidence(
            evidence_id=evidence_id,
            file_hash=sha256_hash,
            user_id="Analyst" # In real app, get from auth context
        )
    except Exception as e:
        print(f"Blockchain Error: {e}")
        
    # 5. Graph Ingestion
    background_tasks.add_task(GraphAnalyzer.ingest_evidence, evidence)
    
    # 6. Origin & Geo Tagging (Async Enrichment)
    from core.intelligence.tagging import TaggingService
    # Capture request context
    request_context = {
        "client_ip": "10.10.160.43", # In real FastAPI use Request object
        "user_agent": "Sentinel-Client/1.0",
        "timestamp": datetime.utcnow().isoformat()
    }
    background_tasks.add_task(TaggingService.process_evidence, evidence, request_context)
    
    # 7. Automated Analysis Pipeline (Extraction -> Enrichment -> AI Summary)
    background_tasks.add_task(run_pipeline, evidence)
        
    return evidence

# Pipeline Orchestrator
from services.extraction import extraction_service
from services.enrichment import enrichment_service
from services.summarizer import summarization_service

async def run_pipeline(evidence: Evidence):
    """
    Orchestrates the full evidence analysis pipeline.
    """
    try:
        print(f"[Pipeline] Starting analysis for {evidence.id} ({evidence.filename})")
        
        # 1. Extraction Layer
        print(f"[Pipeline] Extracting metadata...")
        extractions = extraction_service.extract_all(evidence.file_path, evidence.metadata.get("content_type", ""))
        
        # LOGGING: Show extracted text
        extracted_text_preview = extractions.get("extracted_text", "")[:500]
        print(f"\n{'='*40}\n[Pipeline] RAW EXTRACTED TEXT:\n{extracted_text_preview}...\n{'='*40}\n")
        
        evidence.extraction_data = extractions
        
        # 2. Enrichment Layer
        print(f"[Pipeline] Enriching with OSINT/Infra data...")
        enrichment = enrichment_service.enrich(extractions)
        evidence.enrichment_data = enrichment
        
        # 3. AI Summarization Layer
        print(f"[Pipeline] Generating AI Summary...")
        summary = await summarization_service.generate_summary(evidence.filename, extractions, enrichment)
        
        # LOGGING: Show AI Response
        print(f"\n{'='*40}\n[Pipeline] AI RESPONSE:\n{summary.get('summary')}\n{'='*40}\n")
        
        evidence.ai_summary = summary
        
        # 3.5 Auto-Classification Update
        ai_classification = summary.get("classification")
        if ai_classification and ai_classification != "Other":
            print(f"[Pipeline] Auto-classifying Incident {evidence.incident_id} as {ai_classification}")
            try:
                # Map string to ScamType enum check if needed, but we saved string in DB usually
                await db_manager.update_one(
                    "incidents", 
                    {"id": evidence.incident_id}, 
                    {"$set": {"scam_type": ai_classification, "title": f"Reported {ai_classification}"}}
                )
            except Exception as e:
                print(f"[Pipeline] Failed to update incident type: {e}")
        
        # 4. Finalize
        evidence.status = EvidenceStatus.ANALYZED
        
        # 5. Persist Updates
        await db_manager.update_one("evidence", {"id": evidence.id}, jsonable_encoder(evidence))
        print(f"[Pipeline] Analysis Complete for {evidence.id}")
        
    except Exception as e:
        print(f"[Pipeline] Error analyzing {evidence.id}: {e}")
        import traceback
        traceback.print_exc()
        evidence.status = EvidenceStatus.FAILED
        await db_manager.update_one("evidence", {"id": evidence.id}, jsonable_encoder(evidence))

@router.get("/incident/{incident_id}", response_model=Incident)
async def get_incident(incident_id: str):
    data = await db_manager.find_one("incidents", {"id": incident_id})
    if not data:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    if "_id" in data:
        del data["_id"]
    return Incident(**data)
