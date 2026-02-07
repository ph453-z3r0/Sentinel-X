
import asyncio
import os
import sys
import uuid
import time
from fastapi.testclient import TestClient

# Add backend to path
sys.path.append(os.path.abspath("/home/ph453/SENTINEL_X/backend"))

from main import app

client = TestClient(app)

def test_tagging_flow():
    print("Testing Evidence Tagging Flow...")
    
    # 1. Create dummy incident
    incident_id = str(uuid.uuid4())
    
    # 2. Upload Evidence
    files = {'file': ('tagged_evidence.txt', b"content", 'text/plain')}
    data = {'incident_id': incident_id, 'description': 'Tagging test'}
    
    print(f"Uploading file for tagging...")
    response = client.post("/api/v1/evidence/upload", files=files, data=data)
    
    if response.status_code != 200:
        print(f"Upload failed: {response.text}")
        return

    evidence_id = response.json()['id']
    print(f"Uploaded Evidence ID: {evidence_id}")
    
    # 3. Wait for Background Task
    print("Waiting 2s for background tagging...")
    time.sleep(2) 
    
    # 4. Verify Tags
    print("Fetching updated evidence...")
    list_res = client.get("/api/v1/evidence/")
    items = list_res.json()
    
    found_item = None
    for item in items:
        if item['id'] == evidence_id:
            found_item = item
            break
            
    if not found_item:
        print("❌ Item not found in list.")
        return

    print(f"Origin Tags: {found_item.get('origin_tags')}")
    print(f"Geo Location: {found_item.get('geo_location')}")
    
    if found_item.get('origin_tags') and found_item.get('geo_location'):
        print("✅ Success: Tagging data persisted.")
    else:
        print("❌ Failure: Missing tagging data.")

if __name__ == "__main__":
    test_tagging_flow()
