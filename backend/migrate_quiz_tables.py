import os
import psycopg2
from dotenv import load_dotenv
import json

load_dotenv()

def migrate_quizzes():
    try:
        conn = psycopg2.connect(os.getenv('DATABASE_URL'))
        cur = conn.cursor()
        conn.autocommit = True
        
        print("Creating quiz_categories and questions tables...")
        
        cur.execute("""
            CREATE TABLE IF NOT EXISTS quiz_categories (
                id VARCHAR(100) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                icon VARCHAR(50)
            );
        """)
        
        cur.execute("""
            CREATE TABLE IF NOT EXISTS questions (
                id VARCHAR(100) PRIMARY KEY,
                category_id VARCHAR(100) REFERENCES quiz_categories(id) ON DELETE CASCADE,
                question_text TEXT NOT NULL,
                options JSONB NOT NULL,
                correct_answer INTEGER NOT NULL,
                explanation TEXT,
                topic VARCHAR(255)
            );
        """)
        
        print("Tables created successfully.")
        
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Migration Error: {e}")

if __name__ == "__main__":
    migrate_quizzes()
