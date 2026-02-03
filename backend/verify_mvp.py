
import requests
import json
import time
import threading
import uvicorn
import sys
from main import app

def run_server():
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="error")

def verify_endpoints():
    base_url = "http://127.0.0.1:8000/api/v1"
    
    # Wait for server to start
    time.sleep(3)
    
    print("\nStarting Verification...")
    
    # 1. Test Report Submission
    print("\n[TEST 1] Submitting Fraud Report...")
    payload = {
        "scam_type": "UPI Phishing",
        "description": "I received a message about my bank account being blocked.",
        "text_evidence": [
            "Your SBI account is blocked. Click here to update KYC: http://sbi-kyc-update.xyz. Call 9999999999"
        ],
        "urls": ["http://sbi-kyc-update.xyz"],
        "phone_numbers": ["9999999999"],
        "device_metadata": {"user_agent": "Mozilla/5.0"}
    }
    
    try:
        response = requests.post(f"{base_url}/report", json=payload)
        if response.status_code == 200:
            data = response.json()
            incident_id = data["id"]
            print(f"✅ Report Submitted. ID: {incident_id}")
            print(f"   Risk Score: {data['risk_score']}")
            print(f"   Severity: {data['severity']}")
        else:
            print(f"❌ Failed to submit report: {response.text}")
            return
            
        # 2. Test File Upload
        print("\n[TEST 2] Uploading Evidence...")
        files = {'file': ('evidence.png', b'fake image content', 'image/png')}
        data = {'incident_id': incident_id, 'description': 'Screenshot of SMS'}
        
        response = requests.post(f"{base_url}/upload-evidence", files=files, data=data)
        
        if response.status_code == 200:
            ev_data = response.json()
            print(f"✅ Evidence Uploaded. ID: {ev_data['id']}")
            print(f"   Fingerprint: {ev_data['fingerprint']}")
            print(f"   Hash: {ev_data['hash_sha256']}")
        else:
            print(f"❌ Failed to upload evidence: {response.text}")
        # 3. Test Persistence (List Cases)
        print("\n[TEST 3] Verifying Persistence (List Cases)...")
        response = requests.get(f"{base_url}/cases")
        
        if response.status_code == 200:
            cases = response.json()
            found = False
            for case in cases:
                if case['id'] == incident_id:
                    print(f"✅ Found Incident {incident_id} in Database!")
                    print(f"   Status: {case['status']}, Score: {case['risk_score']}")
                    found = True
                    break
            
            if not found:
                 print(f"❌ Incident {incident_id} NOT found in list. Persistence failed?")
        else:
            print(f"❌ Failed to list cases: {response.text}")

        # 4. Test Syndicate Detection (Graph)
        print("\n[TEST 4] Verifying Syndicate Detection (Graph Analytics)...")
        # Submit a second report with same phone number
        syndicate_payload = payload.copy()
        syndicate_payload["description"] = "Another victim of the same scammer."
        # Use same phone number as Test 1 ("9999999999")
        
        # Note: Test 1 payload had "9999999999".
        # Ensure Test 1 ran first.
        
        resp2 = requests.post(f"{base_url}/report", json=syndicate_payload)
        if resp2.status_code == 200:
             data2 = resp2.json()
             print(f"✅ Second Report Submitted. ID: {data2['id']}")
             print(f"   Risk Score: {data2['risk_score']} (Should be higher than Test 1)")
             
             if data2['risk_score'] > 25: # Test 1 was 25
                 print("✅ Syndicate Detected! Risk score boosted by Graph/OSINT.")
             else:
                 print("⚠️ Risk score did not increase. Graph link might be delayed or OSINT failed.")
        else:
             print(f"❌ Failed to submit syndicate report: {resp2.text}")

    except Exception as e:
        print(f"❌ Verification Failed: {e}")
        
    print("\nVerification Complete.")
    
if __name__ == "__main__":
    # Server is expected to be running externally
    verify_endpoints()
