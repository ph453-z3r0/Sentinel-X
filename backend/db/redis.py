"""
Redis connection manager for SENTINEL X
"""
import redis.asyncio as redis
from typing import Optional
from config.settings import settings


class RedisManager:
    """Redis connection manager"""
    
    def __init__(self):
        self.client: Optional[redis.Redis] = None
    
    async def connect(self):
        """Establish Redis connection"""
        try:
            self.client = await redis.from_url(
                f"redis://{settings.REDIS_HOST}:{settings.REDIS_PORT}/{settings.REDIS_DB}",
                password=settings.REDIS_PASSWORD,
                encoding="utf-8",
                decode_responses=True
            )
            # Test connection
            await self.client.ping()
            print("✓ Redis connected successfully")
        except Exception as e:
            print(f"✗ Redis connection failed: {e}")
            print("  Running without Redis (cache disabled)")
            self.client = None
    
    async def disconnect(self):
        """Close Redis connection"""
        if self.client:
            await self.client.close()
            print("✓ Redis disconnected")
    
    async def get(self, key: str) -> Optional[str]:
        """Get value from Redis"""
        if not self.client:
            return None
        try:
            return await self.client.get(key)
        except Exception as e:
            print(f"Redis get error: {e}")
            return None
    
    async def set(self, key: str, value: str, expire: int = 3600):
        """Set value in Redis with expiration"""
        if not self.client:
            return False
        try:
            await self.client.set(key, value, ex=expire)
            return True
        except Exception as e:
            print(f"Redis set error: {e}")
            return False
    
    async def delete(self, key: str):
        """Delete key from Redis"""
        if not self.client:
            return False
        try:
            await self.client.delete(key)
            return True
        except Exception as e:
            print(f"Redis delete error: {e}")
            return False


# Global Redis manager instance
redis_manager = RedisManager()
