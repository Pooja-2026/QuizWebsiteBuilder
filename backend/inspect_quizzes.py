import sqlite3
import os

db_path = os.path.join('c:\\Users\\Pooja\\Downloads\\Quiz Website Builder\\backend', 'quiz.db')
if not os.path.exists(db_path):
    # Try just 'quiz.db' in the current script's parent dir if the above fails
    db_path = 'backend/quiz.db' 

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

print("--- QUIZ CATEGORIES ---")
try:
  cursor.execute("SELECT id, name FROM quiz_categories")
  categories = cursor.fetchall()
  for cat in categories:
      print(cat)
except Exception as e:
  print(f"Error fetching categories: {e}")

print("\n--- QUESTIONS COUNT BY CATEGORY ---")
try:
  cursor.execute("SELECT category_id, COUNT(*) FROM questions GROUP BY category_id")
  counts = cursor.fetchall()
  for count in counts:
      print(count)
except Exception as e:
  print(f"Error fetching question counts: {e}")

print("\n--- ENGLISH QUESTIONS DETAILS ---")
try:
  cursor.execute("SELECT id, question_text, category_id FROM questions WHERE category_id LIKE '%english%'")
  questions = cursor.fetchall()
  for q in questions:
      print(q)
except Exception as e:
  print(f"Error fetching english questions: {e}")

conn.close()
