import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()

def delete_all_users():
    try:
        url = os.getenv('DATABASE_URL')
        if not url:
            print("DATABASE_URL not found!")
            return

        conn = psycopg2.connect(url)
        conn.autocommit = True
        cur = conn.cursor()

        print("--- DELETING ALL USERS ---")
        cur.execute("DELETE FROM users")
        print(f"Successfully deleted {cur.rowcount} users.")

        cur.close()
        conn.close()

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    delete_all_users()
