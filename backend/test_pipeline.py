import requests
import json
import time

BASE_URL = "http://10.10.160.43:8000/api/v1"

def test_pipeline():
    print(">>> Starting End-to-End Pipeline Test")
    
    # 1. Create Report (Incident)
    print("[1] Creating Incident Report...")
    report_data = {
        "scam_type": "UPI Phishing",
        "description": "Automated Pipeline Test Incident",
        "text_evidence": ["suspicious message"],
        "phone_numbers": [],
        "urls": []
    }
    try:
        res = requests.post(f"{BASE_URL}/evidence/report", json=report_data)
        if res.status_code != 200:
            print(f"FAILED to create report: {res.text}")
            return
        incident = res.json()
        incident_id = incident["id"]
        print(f"SUCCESS: Created Incident {incident_id}")
    except Exception as e:
        print(f"ERROR: {e}")
        return

    # 2. Upload Evidence
    print(f"[2] Uploading Evidence for Incident {incident_id}...")
    files = {
        "file": ("test_evidence.txt", "Urgent: UPI Phishing Detected. Payment request for 5000 INR from unknown VPA.", "text/plain")
    }
    data = {"incident_id": incident_id, "description": "Suspicious UPI payment request"}
    
    try:
        res = requests.post(f"{BASE_URL}/evidence/upload", files=files, data=data)
        if res.status_code != 200:
            print(f"FAILED to upload: {res.text}")
            return
        evidence = res.json()
        evidence_id = evidence["id"]
        print(f"SUCCESS: Uploaded Evidence {evidence_id}")
    except Exception as e:
        print(f"ERROR: {e}")
        return

    # 3. Wait for Async Pipeline
    print("[3] Waiting for Pipeline Processing (5 seconds)...")
    time.sleep(5)
    
    # 4. Verify Results
    print(f"[4] Verifying Pipeline Output for Evidence {evidence_id}...")
    try:
        res = requests.get(f"{BASE_URL}/evidence/{evidence_id}")
        if res.status_code != 200:
            print(f"FAILED to fetch details: {res.text}")
            return
            
        data = res.json()
        
        # Check Extraction
        extraction = data.get("extraction_data", {})
        print(f"   - Extraction: {'OK' if extraction else 'MISSING'}")
        
        # Check Enrichment
        enrichment = data.get("enrichment_data", {})
        print(f"   - Enrichment: {'OK' if enrichment else 'MISSING'}")
        if enrichment:
            print(f"     -> Risk Score: {enrichment.get('risk_score')}")
            
        # Check AI Summary
        summary = data.get("ai_summary", {})
        print(f"   - AI Summary: {'OK' if summary.get('summary') else 'MISSING'}")
        
        if extraction and enrichment and summary.get("summary"):
            print(">>> TEST PASSED: Pipeline Fully Operational")
        else:
            print(">>> TEST FAILED: Missing Pipeline Data")
            
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    test_pipeline()
