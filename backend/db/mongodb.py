"""
MongoDB connection manager for SENTINEL X
"""
from motor.motor_asyncio import AsyncIOMotorClient
from typing import Optional, Dict, Any, List
from config.settings import settings


class MongoDBManager:
    """MongoDB connection manager"""
    
    def __init__(self):
        self.client: Optional[AsyncIOMotorClient] = None
        self.db = None
    
    async def connect(self):
        """Establish MongoDB connection"""
        try:
            self.client = AsyncIOMotorClient(settings.MONGODB_URI, serverSelectionTimeoutMS=2000)
            self.db = self.client[settings.MONGODB_DB]
            # Test connection
            await self.client.admin.command('ping')
            print("✓ MongoDB connected successfully")
        except Exception as e:
            print(f"✗ MongoDB connection failed: {e}")
            print("  Running without MongoDB (document storage disabled)")
            self.client = None
            self.db = None
    
    async def disconnect(self):
        """Close MongoDB connection"""
        if self.client:
            self.client.close()
            print("✓ MongoDB disconnected")
    
    async def insert_one(self, collection: str, document: Dict[str, Any]) -> Optional[str]:
        """Insert a document"""
        if self.db is None:
            return None
        try:
            result = await self.db[collection].insert_one(document)
            return str(result.inserted_id)
        except Exception as e:
            print(f"MongoDB insert error: {e}")
            return None
    
    async def find_one(self, collection: str, query: Dict[str, Any]) -> Optional[Dict]:
        """Find a single document"""
        if self.db is None:
            return None
        try:
            return await self.db[collection].find_one(query)
        except Exception as e:
            print(f"MongoDB find error: {e}")
            return None
    
    async def find_many(self, collection: str, query: Dict[str, Any], limit: int = 100) -> List[Dict]:
        """Find multiple documents"""
        if self.db is None:
            return []
        try:
            cursor = self.db[collection].find(query).limit(limit)
            return await cursor.to_list(length=limit)
        except Exception as e:
            print(f"MongoDB find error: {e}")
            return []
    
    async def update_one(self, collection: str, query: Dict[str, Any], update: Dict[str, Any]) -> bool:
        """Update a document"""
        if self.db is None:
            return False
        try:
            result = await self.db[collection].update_one(query, {"$set": update})
            return result.modified_count > 0
        except Exception as e:
            print(f"MongoDB update error: {e}")
            return False


# Global MongoDB manager instance
mongodb_manager = MongoDBManager()
