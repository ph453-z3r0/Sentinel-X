from fastapi import APIRouter
from typing import List, Optional
from pydantic import BaseModel
import psutil
import time
from datetime import datetime

router = APIRouter(prefix="/api/v1/system", tags=["System Health"])

class SystemHealth(BaseModel):
    name: str
    status: str
    latency: Optional[int] = None
    lastChecked: str
    usage: Optional[float] = None
    unit: Optional[str] = None

@router.get("/health", response_model=List[SystemHealth])
async def get_system_health():
    """
    Get system health status including CPU and RAM usage.
    """
    health_data = []
    
    # CPU Usage
    cpu_percent = psutil.cpu_percent(interval=None)
    health_data.append({
        "name": "CPU Load",
        "status": "warning" if cpu_percent > 80 else "online",
        "lastChecked": datetime.now().isoformat(),
        "usage": cpu_percent,
        "unit": "%"
    })

    # Memory Usage
    memory = psutil.virtual_memory()
    health_data.append({
        "name": "Memory Usage",
        "status": "warning" if memory.percent > 80 else "online",
        "lastChecked": datetime.now().isoformat(),
        "usage": memory.percent,
        "unit": "%"
    })

    # Disk Usage
    disk = psutil.disk_usage('/')
    health_data.append({
        "name": "Disk Usage",
        "status": "warning" if disk.percent > 90 else "online",
        "lastChecked": datetime.now().isoformat(),
        "usage": disk.percent,
        "unit": "%"
    })
    
    # Mock Services (since we don't have real latency checks implemented easily yet)
    # in a real app, we would ping these services
    health_data.append({
        "name": "API Gateway",
        "status": "online",
        "latency": 24,
        "lastChecked": datetime.now().isoformat()
    })
    
    return health_data
