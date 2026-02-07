
import os
from config.settings import settings

def clear_db():
    db_path = "sentinelx.db"
    if os.path.exists(db_path):
        os.remove(db_path)
        print(f"✅ Database {db_path} removed.")
    else:
        print(f"ℹ️  Database {db_path} does not exist.")

if __name__ == "__main__":
    clear_db()
