import os
from dotenv import load_dotenv
import psycopg2
import sys

load_dotenv()

def delete_result(result_id):
    conn_str = os.getenv('DATABASE_URL')
    try:
        conn = psycopg2.connect(conn_str)
        cur = conn.cursor()
        
        # Check if result exists
        cur.execute("SELECT id FROM test_results WHERE id = %s;", (result_id,))
        if not cur.fetchone():
            print(f"Error: Result with ID {result_id} not found.")
            return

        print(f"Deleting test result with ID: {result_id}...")
        cur.execute("DELETE FROM test_results WHERE id = %s;", (result_id,))
        conn.commit()
        print("Result deleted successfully.")
        
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python delete_result.py <result_id>")
    else:
        delete_result(sys.argv[1])
