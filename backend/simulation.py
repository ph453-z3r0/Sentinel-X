
"""
Real-time Simulation Script for Sentinel X
Generates random incidents and posts them to the backend API.
"""
import requests
import random
import time
import uuid
from datetime import datetime
import sys

BASE_URL = "http://localhost:8000"

SCENARIOS = [
    {
        "type": "Phishing",
        "templates": [
            "Suspicious login attempt from {ip}",
            "Phishing email reported by user: {subject}",
            "Fake bank site detected: {domain}"
        ]
    },
    {
        "type": "Malware",
        "templates": [
            "Malware signature detected: {malware_name}",
            "Ransomware encryption attempt blocked on {host}",
            "Suspicious process execution: {process}"
        ]
    },
    {
        "type": "Investment Scam",
        "templates": [
            "Crypto scam reported: {platform}",
            "Ponzi scheme detection: High yield promise",
            "Fake trading bot activity detected"
        ]
    }
]

IPS = [f"192.168.1.{i}" for i in range(10, 255)]
DOMAINS = ["security-alert-update.com", "bank-login-secure.net", "crypto-doubler.io"]
HOSTS = ["WORKSTATION-01", "SERVER-DB-02", "HR-LAPTOP-05"]

def generate_incident():
    scenario = random.choice(SCENARIOS)
    template = random.choice(scenario["templates"])
    
    description = template.format(
        ip=random.choice(IPS),
        subject="Urgent Account Update",
        domain=random.choice(DOMAINS),
        malware_name="WannaCry.Variant.B",
        host=random.choice(HOSTS),
        process="svchost.exe (modified)",
        platform="BitGrow Pro"
    )
    
    incident = {
        "id": f"CASE-{datetime.now().year}-{str(uuid.uuid4())[:8]}",
        "title": f"{scenario['type']}: {description[:30]}...",
        "scam_type": scenario['type'],
        "description": description,
        "occurred_at": datetime.utcnow().isoformat(),
        "status": "new",
        "risk_score": random.randint(60, 95),
        "severity": random.choice(["MEDIUM", "HIGH", "CRITICAL"]),
        "indicators": [random.choice(IPS), random.choice(DOMAINS)]
    }
    return incident

def main():
    print("🚀 Starting Sentinel X Real-time Simulation...")
    print(f"📡 Target: {BASE_URL}")
    print("Press Ctrl+C to stop.")
    
    # Check if backend is up
    try:
        requests.get(f"{BASE_URL}/health")
    except:
        print("❌ Backend not reachable. Please start it first.")
        sys.exit(1)
        
    incident_count = 0
    try:
        while True:
            incident = generate_incident()
            
            try:
                res = requests.post(f"{BASE_URL}/api/v1/intelligence/incidents", json=incident)
                if res.status_code == 201:
                    print(f"[{datetime.now().strftime('%H:%M:%S')}] ✅ Created Incident: {incident['title']}")
                    incident_count += 1
                else:
                    print(f"❌ Failed to create incident: {res.text}")
            except Exception as e:
                print(f"❌ Error: {e}")
            
            # Random delay between 2 to 8 seconds
            delay = random.randint(2, 8)
            time.sleep(delay)
            
    except KeyboardInterrupt:
        print(f"\n🛑 Simulation processed {incident_count} incidents.")

if __name__ == "__main__":
    main()
