"""
Seed script for SENTINEL X SQLite Database.
Populates the database with realistic forensic data for the live demo.
"""
import asyncio
import uuid
from datetime import datetime
from db.sqlite import db_manager

async def seed_data():
    print("🌱 Seeding SENTINEL X Database...")
    
    # 1. Connect
    db_manager.connect()
    
    # 2. Clear existing data (optional, for clean slate)
    # db_manager._conn.execute("DELETE FROM documents")
    
    # 3. Create Scams/Incidents
    incidents = [
        {
            "id": "CASE-2024-CRYPTO-001",
            "title": "Crypto Investment Fraud - BitGrow",
            "scam_type": "Investment Scam",
            "description": "User reported a fake investment platform 'BitGrow' that promised 200% returns in 24 hours. Initial small withdrawal worked, but large deposit of 2.1 BTC is now locked. Support demands 'tax fee' to release funds.",
            "occurred_at": datetime.utcnow().isoformat(),
            "status": "active",
            "risk_score": 88,
            "severity": "high",
            "indicators": ["1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa", "bitgrow-support.com", "+1-555-0123"]
        },
        {
            "id": "CASE-2024-PHISH-042",
            "title": "Bank KYC Phishing Campaign",
            "scam_type": "UPI Phishing",
            "description": "SMS campaign targeting HDFC customers asking to update KYC via 'hdfc-kyc-update.com'. Link downloads an APK that steals OTPs.",
            "occurred_at": datetime.utcnow().isoformat(),
            "status": "investigating",
            "risk_score": 75,
            "severity": "medium",
            "indicators": ["hdfc-kyc-update.com", "bit.ly/kyc-urgent"]
        },
        {
            "id": "CASE-2024-JOB-118",
            "title": "Part-time Job Scam - 'Like & Earn'",
            "scam_type": "Job Scam",
            "description": "Victim added to Telegram group offering money for liking YouTube videos. Paid small amounts initially, then asked for 'prepaid task' of 50k. Victim lost 1.5L total.",
            "occurred_at": datetime.utcnow().isoformat(),
            "status": "new",
            "risk_score": 62,
            "severity": "medium",
            "indicators": ["@HR_Sarah_Manager", "t.me/earnmoney_officials"]
        }
    ]
    
    print(f"   Insert {len(incidents)} Incidents...")
    for inc in incidents:
        await db_manager.insert_one("incidents", inc)

    # 4. Create Evidence
    evidence_items = [
        {
            "id": str(uuid.uuid4()),
            "incident_id": "CASE-2024-CRYPTO-001",
            "evidence_type": "text",
            "name": "Chat Log with Support",
            "description": "Telegram chat export showing the demand for tax fees.",
            "content": "Support: Sir your account is frozen. Please pay 10% tax. \nUser: I already paid fee. \nSupport: That was processing fee. This is government tax.",
            "status": "secured"
        },
        {
            "id": str(uuid.uuid4()),
            "incident_id": "CASE-2024-CRYPTO-001",
            "evidence_type": "file",
            "name": "screenshot_payment.jpg",
            "description": "Screenshot of the USDT transfer to the scammer's wallet.",
            "file_path": "/uploads/mock_screenshot.jpg", # Mock path
            "status": "secured"
        }
    ]
    
    print(f"   Insert {len(evidence_items)} Evidence items...")
    for ev in evidence_items:
        await db_manager.insert_one("evidence", ev)

    print("✅ Seeding Complete!")
    db_manager.disconnect()

if __name__ == "__main__":
    asyncio.run(seed_data())
