"""
SENTINEL X - Main FastAPI Application
Advanced Forensic Intelligence Platform
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from config.settings import settings
from db import redis_manager, neo4j_manager, mongodb_manager
from api.v1.intelligence import router as intelligence_router
from api.v1.evidence import router as evidence_router
from api.v1.analytics import router as analytics_router
from api.v1.system import router as system_router
from api.v1.auth import router as auth_router
import uvicorn




@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager"""
    # Startup
    print("\n" + "="*60)
    print("🚀 SENTINEL X Backend Starting...")
    print("="*60)
    
    # Connect to databases
    try:
        await redis_manager.connect()
        await neo4j_manager.connect()
        await mongodb_manager.connect()
        print("\n✓ All systems operational")
    except Exception as e:
        print(f"\n⚠ Database connection warning: {e}")
        print("Running in limited mode")
    
    print(f"✓ API running at http://{settings.API_HOST}:{settings.API_PORT}")
    print(f"✓ Documentation at http://{settings.API_HOST}:{settings.API_PORT}/docs")
    print("="*60 + "\n")
    
    yield
    
    # Shutdown
    print("\n" + "="*60)
    print("🛑 SENTINEL X Backend Shutting Down...")
    print("="*60)
    
    await redis_manager.disconnect()
    await neo4j_manager.disconnect()
    await mongodb_manager.disconnect()
    
    print("✓ Shutdown complete")
    print("="*60 + "\n")


# Create FastAPI application
app = FastAPI(
    title=settings.API_TITLE,
    version=settings.API_VERSION,
    description="Advanced Forensic Intelligence Platform",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(intelligence_router)
app.include_router(evidence_router)
app.include_router(analytics_router)
app.include_router(system_router)
app.include_router(auth_router)


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "service": "SENTINEL X",
        "version": settings.API_VERSION,
        "status": "operational",
        "description": "Advanced Forensic Intelligence Platform",
        "documentation": "/docs"
    }


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "databases": {
            "redis": redis_manager.client is not None,
            "neo4j": neo4j_manager.driver is not None,
            "mongodb": mongodb_manager.db is not None
        }
    }


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=True,
        log_level=settings.LOG_LEVEL.lower()
    )
