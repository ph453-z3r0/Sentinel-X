"""
SQLite Manager for SENTINEL X
Mimics MongoDB interface using SQLite with JSON storage for rapid prototyping.
"""
import sqlite3
import json
import logging
from typing import Optional, Dict, Any, List
from config.settings import settings

class SQLiteManager:
    """
    SQLite-based document store.
    Stores documents as JSON blobs in a 'documents' table.
    Schema:
        collection (TEXT) - Acts as the table name
        id (TEXT) - Document ID (extracted from doc or generated)
        data (JSON) - The full document
    """
    
    def __init__(self, db_path: str = "sentinelx.db"):
        self.db_path = db_path
        self._conn = None
        self.logger = logging.getLogger("SQLiteManager")

    def connect(self):
        """Establish connection and create tables"""
        try:
            self._conn = sqlite3.connect(self.db_path, check_same_thread=False)
            self._create_tables()
            print(f"✓ SQLite connected ({self.db_path})")
        except Exception as e:
            print(f"✗ SQLite connection failed: {e}")
            self._conn = None

    def _create_tables(self):
        """Create necessary tables if they don't exist"""
        if not self._conn:
            return
        
        cursor = self._conn.cursor()
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS documents (
            collection TEXT NOT NULL,
            id TEXT NOT NULL,
            data JSON NOT NULL,
            PRIMARY KEY (collection, id)
        );
        """)
        
        # Index on collection for speed
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_collection ON documents(collection);")
        
        self._conn.commit()

    def disconnect(self):
        """Close connection"""
        if self._conn:
            self._conn.close()
            print("✓ SQLite disconnected")

    async def insert_one(self, collection: str, document: Dict[str, Any]) -> Optional[str]:
        """Insert a document"""
        if not self._conn:
            self.connect()
            
        try:
            doc_id = document.get("id") or document.get("_id")
            if not doc_id:
                # If no ID, generate one (though typically caller provides uuid)
                import uuid
                doc_id = str(uuid.uuid4())
                document["id"] = doc_id

            # Ensure ID is string
            doc_id = str(doc_id)
            
            cursor = self._conn.cursor()
            cursor.execute(
                "INSERT OR REPLACE INTO documents (collection, id, data) VALUES (?, ?, ?)",
                (collection, doc_id, json.dumps(document))
            )
            self._conn.commit()
            return doc_id
        except Exception as e:
            print(f"SQLite insert error: {e}")
            return None

    async def find_one(self, collection: str, query: Dict[str, Any]) -> Optional[Dict]:
        """
        Find a single document.
        NOTE: Simple query support only (key-value exact match).
        """
        if not self._conn:
            self.connect()
            
        try:
            # If querying by ID, maximize performance
            if "id" in query:
                cursor = self._conn.cursor()
                cursor.execute(
                    "SELECT data FROM documents WHERE collection = ? AND id = ?",
                    (collection, str(query["id"]))
                )
                row = cursor.fetchone()
                if row:
                    return json.loads(row[0])
                return None

            # Fallback: Scan collection (OK for small demo datasets)
            # In a real app, we'd use JSON_EXTRACT in SQL, but let's do Python filtering for flexibility in this demo
            cursor = self._conn.cursor()
            cursor.execute("SELECT data FROM documents WHERE collection = ?", (collection,))
            rows = cursor.fetchall()
            
            for row in rows:
                doc = json.loads(row[0])
                if self._matches_query(doc, query):
                    return doc
            return None
        except Exception as e:
            print(f"SQLite find error: {e}")
            return None

    async def find_many(self, collection: str, query: Dict[str, Any], limit: int = 100) -> List[Dict]:
        """Find multiple documents"""
        if not self._conn:
            self.connect()
            
        try:
            cursor = self._conn.cursor()
            cursor.execute("SELECT data FROM documents WHERE collection = ?", (collection,))
            
            results = []
            # Fetch all and filter in python (efficient enough for <10k records demo)
            # Real production would use JSON1 extension queries
            rows = cursor.fetchall()
            
            for row in rows:
                if len(results) >= limit:
                    break
                    
                doc = json.loads(row[0])
                if self._matches_query(doc, query):
                    results.append(doc)
            
            return results
        except Exception as e:
            print(f"SQLite find_many error: {e}")
            return []

    async def update_one(self, collection: str, query: Dict[str, Any], update: Dict[str, Any]) -> bool:
        """Update a document"""
        if not self._conn:
            self.connect()

        try:
            # 1. Find the document first
            doc = await self.find_one(collection, query)
            if not doc:
                return False
            
            # 2. Apply updates
            # Support basic $set only for now
            changes = update.get("$set", update) 
            doc.update(changes)
            
            # 3. Save back
            return await self.insert_one(collection, doc) is not None
        except Exception as e:
            print(f"SQLite update error: {e}")
            return False

    def _matches_query(self, doc: Dict, query: Dict) -> bool:
        """Helper for simple in-memory filtering"""
        for k, v in query.items():
            if k not in doc:
                return False
            if doc[k] != v:
                return False
        return True

# Global instance
db_manager = SQLiteManager()
