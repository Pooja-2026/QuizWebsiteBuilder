import os
from dotenv import load_dotenv
import psycopg2
from psycopg2.extras import RealDictCursor
import json

load_dotenv()

def verify_db():
    conn_str = os.getenv('DATABASE_URL')
    try:
        conn = psycopg2.connect(conn_str)
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        print("Checking users table...")
        cur.execute("SELECT id, full_name, email FROM users;")
        users = cur.fetchall()
        print(f"Total users: {len(users)}")
        for user in users:
            print(f" - {user['id']}: {user['full_name']} ({user['email']})")
            
        print("\nChecking test_results table...")
        cur.execute("SELECT * FROM test_results ORDER BY completed_at DESC;")
        results = cur.fetchall()
        print(f"Total results: {len(results)}")
        
        for res in results:
            print(f"\nResult ID: {res['id']}")
            print(f"User ID: {res['user_id']}")
            print(f"Category: {res['category_name']} ({res['category_id']}")
            print(f"Total Questions: {res['total_questions']}")
            print(f"Attempted: {res['questions_attempted']}")
            print(f"Correct: {res['correct_answers']}")
            print(f"Wrong: {res['wrong_answers']}")
            print(f"Score: {res['score']}%")
            print(f"Time Elapsed: {res['time_elapsed']}s")
            print(f"Completed At: {res['completed_at']}")
            has_review = "Yes" if res['review_data'] else "No"
            print(f"Has Review Data: {has_review}")
            if res['review_data']:
                review_count = len(res['review_data'])
                print(f"Review Questions Count: {review_count}")
        
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    verify_db()
