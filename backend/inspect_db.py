import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()

def inspect_db():
    try:
        url = os.getenv('DATABASE_URL')
        if not url:
            print("DATABASE_URL not found!")
            return

        conn = psycopg2.connect(url)
        cur = conn.cursor()

        print("--- USERS TABLE COLUMNS ---")
        cur.execute("SELECT column_name FROM information_schema.columns WHERE table_name = 'users'")
        columns = cur.fetchall()
        print([c[0] for c in columns])

        print("\n--- ALL USERS ---")
        # Assuming typical columns based on previous context or just fetch all
        cur.execute("SELECT * FROM users")
        users = cur.fetchall()
        for u in users:
            print(u)
        
        print("\n--- PYTHON TEST RESULTS COUNT ---")
        # Check column name for category in test_results - previous view_table.py showed 'category_id'
        cur.execute("SELECT count(*) FROM test_results WHERE category_id = 'python'")
        count_python = cur.fetchone()[0]
        print(f"Count: {count_python}")

        cur.close()
        conn.close()

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    inspect_db()
