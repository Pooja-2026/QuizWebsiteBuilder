import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()

def delete_data():
    try:
        url = os.getenv('DATABASE_URL')
        if not url:
            print("DATABASE_URL not found!")
            return

        conn = psycopg2.connect(url)
        conn.autocommit = True
        cur = conn.cursor()

        # Delete Test User
        print("--- DELETING TEST USER ---")
        cur.execute("SELECT * FROM users WHERE email = 'testapi@example.com'")
        user = cur.fetchone()
        if user:
            print(f"Found user: {user}")
            cur.execute("DELETE FROM users WHERE email = 'testapi@example.com'")
            print("User deleted.")
        else:
            print("User 'testapi@example.com' not found.")

        # Delete Python Test Results
        print("\n--- DELETING PYTHON TEST RESULTS ---")
        cur.execute("DELETE FROM test_results WHERE category_id = 'python'")
        print(f"Deleted {cur.rowcount} python test results.")

        cur.close()
        conn.close()

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    delete_data()
