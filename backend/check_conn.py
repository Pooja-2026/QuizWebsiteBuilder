import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()

def show_conn_info():
    url = os.getenv('DATABASE_URL')
    print(f"\n--- Python Connection Info ---")
    print(f"Full URL (Hidden Pass): {url.replace(':password@', ':****@')}")
    
    try:
        conn = psycopg2.connect(url)
        print("\n--- Connected Successfully! ---")
        dsn = conn.get_dsn_parameters()
        print(f"Connected to Database: {dsn.get('dbname')}")
        print(f"User: {dsn.get('user')}")
        print(f"Port: {dsn.get('port')}")
        print(f"Host: {dsn.get('host', 'localhost')}") # dsn might not show host if using local socket, but let's see
        
        cur = conn.cursor()
        cur.execute("SELECT count(*) FROM test_results;")
        count = cur.fetchone()[0]
        print(f"\nRow Count in 'test_results': {count}")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    show_conn_info()
