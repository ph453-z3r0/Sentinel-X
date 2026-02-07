
"""
Evidence Tagging Service
Handles File Metadata Extraction and Origin/Geo Tagging
"""
import os
import mimetypes
from datetime import datetime
from typing import Dict, Any, Optional
from fastapi.encoders import jsonable_encoder
import socket

# Try to import specialized libraries, but fail softly
try:
    from PIL import Image
    from PIL.ExifTags import TAGS
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

try:
    import geoip2.database
    HAS_GEOIP = False # Set to True if DB path is configured
except ImportError:
    HAS_GEOIP = False

from models.evidence import Evidence
from db.sqlite import db_manager

class TaggingService:
    
    @staticmethod
    async def process_evidence(evidence: Evidence, request_info: Dict[str, Any]):
        """
        Enrich evidence with tags and save back to DB.
        """
        print(f"🏷️  Tagging Evidence: {evidence.id}")
        
        # 1. Origin Tagging (from Request)
        client_ip = request_info.get("client_ip")
        user_agent = request_info.get("user_agent")
        
        origin_tags = {
            "upload_ip": client_ip,
            "user_agent": user_agent,
            "system_host": socket.gethostname(),
            "tagged_at": datetime.utcnow().isoformat()
        }
        
        # 2. File Metadata Extraction
        if evidence.file_path and os.path.exists(evidence.file_path):
            file_meta = TaggingService._extract_file_metadata(evidence.file_path)
            origin_tags.update(file_meta)
            
        # 3. Geolocation (from IP or File)
        geo_location = TaggingService._derive_geolocation(client_ip, origin_tags)
        
        # 4. Update Evidence Object
        evidence.origin_tags = origin_tags
        evidence.geo_location = geo_location
        evidence.status = "analyzed" # Update status
        
        # 5. Persist Update
        try:
            update_data = {
                "$set": {
                    "origin_tags": origin_tags,
                    "geo_location": geo_location,
                    "status": "analyzed"
                }
            }
            await db_manager.update_one("evidence", {"id": evidence.id}, update_data)
            print(f"✅ Evidence {evidence.id} tagged successfully.")
        except Exception as e:
            print(f"❌ Failed to update tagged evidence: {e}")

    @staticmethod
    def _extract_file_metadata(file_path: str) -> Dict[str, Any]:
        """Extract basic and specific file metadata"""
        meta = {}
        try:
            stat = os.stat(file_path)
            meta["file_size_bytes"] = stat.st_size
            meta["created_timestamp"] = stat.st_ctime
            
            # Image EXIF
            mime = mimetypes.guess_type(file_path)[0]
            if HAS_PIL and mime and mime.startswith('image'):
                try:
                    with Image.open(file_path) as img:
                        exif_data = img._getexif()
                        if exif_data:
                            for tag, value in exif_data.items():
                                tag_name = TAGS.get(tag, tag)
                                # Filter only safely serializable tags
                                if isinstance(value, (str, int, float)):
                                    meta[f"exif_{tag_name}"] = value
                except Exception:
                    pass
        except Exception as e:
            print(f"Metadata extraction warning: {e}")
            
        return meta

    @staticmethod
    def _derive_geolocation(ip: str, file_meta: Dict[str, Any]) -> Dict[str, Any]:
        """Derive Lat/Lon/City from IP or Metadata"""
        geo = {
            "source": "unknown",
            "lat": 0.0,
            "lon": 0.0,
            "city": "Unknown",
            "country": "Unknown"
        }
        
        # Priority 1: Request IP (Mock implementation for now)
        # In prod, integrate with MaxMind GeoIP or API
        if ip and ip not in ["127.0.0.1", "localhost", "::1"]:
            # Mock Geo for demo based on subnet (just for visualization)
            if ip.startswith("10."): 
                geo = {
                    "source": "internal_network",
                    "lat": 28.6139,
                    "lon": 77.2090, 
                    "city": "New Delhi (Internal)",
                    "country": "India"
                }
            else:
                geo["source"] = "ip_lookup"
                # Public IP logic would go here
                
        # Priority 2: EXIF GPS (if available, overrides IP)
        if "exif_GPSInfo" in file_meta:
             geo["source"] = "exif_gps"
             # Parsing utils would go here
             geo["note"] = "Extracted from file header"

        return geo
