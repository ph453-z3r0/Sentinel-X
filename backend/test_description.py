
import asyncio
import os
import sys
import uuid
from fastapi.testclient import TestClient

# Add backend to path
sys.path.append(os.path.abspath("/home/ph453/SENTINEL_X/backend"))

from main import app

client = TestClient(app)

def test_description_save():
    print("Testing Evidence Description Save...")
    
    # 1. Create dummy incident
    incident_id = str(uuid.uuid4())
    print(f"Using Incident ID: {incident_id}")
    
    # 2. Upload Evidence WITH Description
    description_text = "This is a critical evidence file."
    files = {'file': ('desc_test.txt', b"content", 'text/plain')}
    data = {
        'incident_id': incident_id, 
        'description': description_text
    }
    
    print(f"Uploading with description: '{description_text}'")
    response = client.post("/api/v1/evidence/upload", files=files, data=data)
    
    if response.status_code != 200:
        print(f"Upload failed: {response.text}")
        return

    evidence_item = response.json()
    saved_desc = evidence_item.get("description")
    print(f"Response Description: '{saved_desc}'")
    
    if saved_desc == description_text:
        print("✅ Success: Description returned in response.")
    else:
        print(f"❌ Failure: Description mismatch. Expected '{description_text}', got '{saved_desc}'")

    # 3. Verify in List
    print("Verifying in List API...")
    list_res = client.get("/api/v1/evidence/")
    items = list_res.json()
    found = False
    for item in items:
        if item['id'] == evidence_item['id']:
            found = True
            print(f"Found item in list. Description: '{item.get('description')}'")
            if item.get('description') == description_text:
                print("✅ Success: Description persisted in DB.")
            else:
                print("❌ Failure: Description NOT persisted in DB.")
            break
    
    if not found:
        print("❌ Failure: Item not found in list.")

if __name__ == "__main__":
    test_description_save()
