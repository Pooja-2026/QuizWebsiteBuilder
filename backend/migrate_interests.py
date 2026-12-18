import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

def migrate():
    conn_url = os.getenv('DATABASE_URL')
    try:
        conn = psycopg2.connect(conn_url)
        cur = conn.cursor()
        
        # Add column if not exists
        print("Checking for 'interests' column in 'users' table...")
        cur.execute("""
            ALTER TABLE users ADD COLUMN IF NOT EXISTS interests TEXT;
        """)
        
        conn.commit()
        print("Migration successful: 'interests' column added or already exists.")
        
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Migration failed: {e}")

if __name__ == "__main__":
    migrate()
