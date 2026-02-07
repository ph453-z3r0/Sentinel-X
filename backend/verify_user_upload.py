
import asyncio
import os
import sys
import uuid
import time
import json
from fastapi.testclient import TestClient

# Add backend to path
sys.path.append(os.path.abspath("/home/ph453/SENTINEL_X/backend"))

from main import app

client = TestClient(app)

USER_FILE_PATH = "/home/ph453/.gemini/antigravity/brain/9e355a9f-09c5-4ab9-b6f1-091d7af1a176/uploaded_media_1770297194103.jpg"

def verify_user_upload():
    print("🚀 Uploading User File for Analysis...")
    
    if not os.path.exists(USER_FILE_PATH):
        print(f"❌ Error: File not found at {USER_FILE_PATH}")
        return

    # 1. Create dummy incident
    incident_id = str(uuid.uuid4())
    
    # 2. Upload Evidence
    with open(USER_FILE_PATH, "rb") as f:
        files = {'file': ('uploaded_media.jpg', f, 'image/jpeg')}
        data = {'incident_id': incident_id, 'description': 'User provided SMS screenshot'}
        
        print(f"📤 Uploading...")
        response = client.post("/api/v1/evidence/upload", files=files, data=data)
    
    if response.status_code != 200:
        print(f"❌ Upload failed: {response.text}")
        return

    evidence_id = response.json()['id']
    print(f"✅ Upload Successful. ID: {evidence_id}")
    
    # 3. Wait for Background Task
    print("⏳ Waiting 2s for background tagging...")
    time.sleep(2) 
    
    # 4. Fetch Details
    print("🔍 Fetching Evidence Details...")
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

    print("\n" + "="*40)
    print("RESULTS: EVIDENCE TAGGING")
    print("="*40)
    
    origin = found_item.get('origin_tags', {})
    geo = found_item.get('geo_location', {})
    
    print(f"📍 Origin Information:")
    print(json.dumps(origin, indent=2))
    
    print(f"\n🌍 Geo-Location Tag:")
    print(json.dumps(geo, indent=2))
    print("="*40)

if __name__ == "__main__":
    verify_user_upload()
