
import asyncio
import os
import sys

# Add backend to path
sys.path.append(os.path.abspath("/home/ph453/SENTINEL_X/backend"))

from db.sqlite import db_manager
from datetime import datetime
from fastapi.encoders import jsonable_encoder

async def test_db():
    print("Testing DB Connection...")
    db_manager.connect()
    
    # Test Insert
    test_doc = {
        "id": "test-id-1",
        "title": "Test Incident",
        "timestamp": datetime.utcnow().isoformat(),
        "created_at": datetime.utcnow()
    }
    
    encoded_doc = jsonable_encoder(test_doc)
    print(f"Inserting: {encoded_doc}")
    
    res = await db_manager.insert_one("incidents", encoded_doc)
    print(f"Insert Result: {res}")
    
    # Test Find
    print("Finding document...")
    found = await db_manager.find_one("incidents", {"id": "test-id-1"})
    print(f"Found: {found}")
    
    assert found['title'] == "Test Incident"
    
    # Test Find Many
    print("Finding many...")
    all_docs = await db_manager.find_many("incidents", {})
    print(f"Count: {len(all_docs)}")
    
    db_manager.disconnect()

if __name__ == "__main__":
    asyncio.run(test_db())
