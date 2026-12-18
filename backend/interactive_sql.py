import os
import psycopg2
from dotenv import load_dotenv

# Load credentials from .env
load_dotenv()

def interactive_shell():
    print("="*60)
    print("      INTERACTIVE SQL SHELL (Connected to quiz_db)")
    print("="*60)
    
    try:
        # Connect using the EXACT settings from your project
        conn = psycopg2.connect(os.getenv('DATABASE_URL'))
        cur = conn.cursor()
        conn.autocommit = True
        
        print(f"Connected to: {conn.dsn}")
        print("-" * 60)
        print("Type your SQL query and press Enter.")
        print("Type 'exit' to quit.")
        print("-" * 60)

        while True:
            query = input("\nquiz_db> ").strip()
            
            if query.lower() in ['exit', 'quit', 'q']:
                break
                
            if not query:
                continue
                
            try:
                cur.execute(query)
                
                if cur.description:
                    # It's a SELECT statement, fetch results
                    rows = cur.fetchall()
                    colnames = [desc[0] for desc in cur.description]
                    
                    if not rows:
                        print("(0 rows)")
                        continue

                    # Calculate text widths
                    widths = [len(c) for c in colnames]
                    formatted_rows = []
                    
                    for row in rows:
                        new_row = []
                        for i, val in enumerate(row):
                            s = str(val)
                            # Truncate long columns (like JSON) to keep display readable
                            if len(s) > 50:
                                s = s[:47] + "..."
                            new_row.append(s)
                            widths[i] = max(widths[i], len(s))
                        formatted_rows.append(new_row)
                    
                    # Create format string (e.g., "{:<5} | {:<20} | ...")
                    fmt = " | ".join([f"{{:<{w}}}" for w in widths])
                    
                    # Print Header
                    separator = "-" * (sum(widths) + 3 * (len(widths) - 1))
                    print(separator)
                    print(fmt.format(*colnames))
                    print(separator)
                    
                    # Print Rows
                    for row in formatted_rows:
                        print(fmt.format(*row))
                    
                    print(separator)
                    print(f"({len(rows)} rows)")
                else:
                    # It's an INSERT/UPDATE/DELETE/CREATE
                    print("Query executed successfully.")
                    
            except Exception as e:
                print(f"SQL Error: {e}")
                # Reset cursor after error
                conn.rollback()
                
    except Exception as e:
        print(f"Connection Error: {e}")
    finally:
        if 'conn' in locals(): conn.close()
        print("\nGoodbye!")

if __name__ == "__main__":
    interactive_shell()
