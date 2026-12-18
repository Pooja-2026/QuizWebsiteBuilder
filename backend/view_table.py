import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()

def view_table():
    try:
        conn = psycopg2.connect(os.getenv('DATABASE_URL'))
        cur = conn.cursor()
        
        # Select specific columns to fit on screen
        cur.execute("""
            SELECT id, category_id, total_questions, correct_answers, score, time_elapsed 
            FROM test_results 
            ORDER BY id DESC
        """)
        rows = cur.fetchall()
        
        # Get column names
        colnames = [desc[0] for desc in cur.description]
        
        # Calculate column widths
        widths = [len(c) for c in colnames]
        for row in rows:
            for i, val in enumerate(row):
                widths[i] = max(widths[i], len(str(val)))
                
        # Create format string
        fmt = " | ".join([f"{{:<{w}}}" for w in widths])
        
        # Print header
        print("-" * (sum(widths) + 3 * (len(widths) - 1)))
        print(fmt.format(*colnames))
        print("-" * (sum(widths) + 3 * (len(widths) - 1)))
        
        # Print rows
        for row in rows:
            print(fmt.format(*[str(val) for val in row]))
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        if 'conn' in locals(): conn.close()

if __name__ == "__main__":
    view_table()
