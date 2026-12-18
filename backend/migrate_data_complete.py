import os
import re
import json
import psycopg2
from dotenv import load_dotenv

load_dotenv()

def extract_and_migrate():
    with open('src/app/data/quizData.ts', 'r', encoding='utf-8') as f:
        content = f.read()

    # Find the quizCategories array content
    match = re.search(r'export const quizCategories: QuizCategory\[\] = \[(.*)\];', content, re.DOTALL)
    if not match:
        print("Could not find quizCategories array!")
        return

    # This is a very rough way to extract - normally we'd use a parser
    # But for this case, let's try to clean it up and make it JSON-like
    # We'll extract categories one by one
    categories_content = match.group(1)
    
    # Simple split by category objects (starting with { id: '...')
    # This assumes a consistent formatting
    category_matches = re.finditer(r'\{[^{]*?id: \'(.*?)\',[^{]*?name: \'(.*?)\',[^{]*?description: \'(.*?)\',[^{]*?icon: \'(.*?)\',[^{]*?questions: \[(.*?)\]\s*\},', categories_content, re.DOTALL)
    
    conn = psycopg2.connect(os.getenv('DATABASE_URL'))
    cur = conn.cursor()
    conn.autocommit = True

    for cat in category_matches:
        cat_id = cat.group(1)
        cat_name = cat.group(2)
        cat_desc = cat.group(3)
        cat_icon = cat.group(4)
        questions_raw = cat.group(5)

        print(f"Migrating category: {cat_name} ({cat_id})")
        
        cur.execute("INSERT INTO quiz_categories (id, name, description, icon) VALUES (%s, %s, %s, %s) ON CONFLICT (id) DO NOTHING;", 
                    (cat_id, cat_name, cat_desc, cat_icon))

        # Extract questions
        question_matches = re.finditer(r'\{[^{]*?id: \'(.*?)\',[^{]*?question: \'(.*?)\',[^{]*?options: \[(.*?)\],[^{]*?correctAnswer: (\d+),[^{]*?explanation: \'(.*?)\',[^{]*?topic: \'(.*?)\',', questions_raw, re.DOTALL)
        
        for q in question_matches:
            q_id = q.group(1)
            q_text = q.group(2)
            options_raw = q.group(3).replace("'", "").split(',')
            options = [o.strip() for o in options_raw]
            correct_answer = int(q.group(4))
            explanation = q.group(5)
            topic = q.group(6)

            cur.execute("""
                INSERT INTO questions (id, category_id, question_text, options, correct_answer, explanation, topic)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (id) DO NOTHING;
            """, (q_id, cat_id, q_text, json.dumps(options), correct_answer, explanation, topic))

    cur.close()
    conn.close()
    print("Migration complete!")

if __name__ == "__main__":
    extract_and_migrate()
