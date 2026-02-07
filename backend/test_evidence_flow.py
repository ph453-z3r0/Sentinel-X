
import asyncio
import os
import sys
import uuid
from fastapi.testclient import TestClient

# Add backend to path
sys.path.append(os.path.abspath("/home/ph453/SENTINEL_X/backend"))

from main import app
from models.evidence import ScamType

client = TestClient(app)

def test_evidence_flow():
    print("Testing Evidence Submission...")
    
    # 1. Test Report Creation with NEW Type
    payload = {
        "scam_type": "Malware",
        "description": "Test Malware Incident",
        "text_evidence": ["malware.exe"],
        "phone_numbers": [],
        "urls": [],
        "device_metadata": {}
    }
    
    print(f"Sending Report: {payload}")
    response = client.post("/api/v1/evidence/report", json=payload)
    print(f"Report Response Status: {response.status_code}")
    if response.status_code != 200:
        print(f"Error: {response.text}")
        return
        
    incident = response.json()
    print(f"Created Incident ID: {incident['id']}")
    assert incident['scam_type'] == "Malware"
    
    # 2. Test Evidence Upload
    incident_id = incident['id']
    print("\nTesting Upload...")
    
    file_content = b"fake-malware-content"
    files = {'file': ('test_malware.bin', file_content, 'application/octet-stream')}
    data = {'incident_id': incident_id, 'description': 'Malware binary'}
    
    response = client.post("/api/v1/evidence/upload", files=files, data=data)
    print(f"Upload Response Status: {response.status_code}")
    if response.status_code != 200:
        print(f"Error: {response.text}")
        return
        
    evidence_item = response.json()
    print(f"Uploaded Evidence ID: {evidence_item['id']}")
    print("✅ Evidence Flow Verified")

if __name__ == "__main__":
    test_evidence_flow()
