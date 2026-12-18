import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_flows():
    print("Starting verification flows...")
    cat_id = "test-quiz-123"
    
    # 0. Cleanup if exists
    requests.delete(f"{BASE_URL}/admin/quizzes/{cat_id}")
    cat_data = {
        "id": cat_id,
        "name": "Integration Test Quiz",
        "description": "Verification of management flows",
        "icon": "Test"
    }
    res = requests.post(f"{BASE_URL}/admin/quizzes", json=cat_data)
    print(f"Create Category: {res.status_code} - {res.text}")
    assert res.status_code == 201

    # 2. Add a question
    q_data = {
        "id": f"{cat_id}-q1",
        "categoryId": cat_id,
        "question": "What is 1+1?",
        "options": ["1", "2", "3", "4"],
        "correctAnswer": 1,
        "explanation": "Simple math",
        "topic": "Math"
    }
    res = requests.post(f"{BASE_URL}/admin/questions", json=q_data)
    print(f"Add Question: {res.status_code} - {res.text}")
    assert res.status_code == 201

    # 3. Update category
    cat_data["name"] = "Updated Test Quiz"
    res = requests.put(f"{BASE_URL}/admin/quizzes/{cat_id}", json=cat_data)
    print(f"Update Category: {res.status_code} - {res.text}")
    assert res.status_code == 200

    # 4. Verify updated name in list
    res = requests.get(f"{BASE_URL}/quizzes")
    quizzes = res.json()
    found = next((q for q in quizzes if q['id'] == cat_id), None)
    print(f"Category in list: {found['name'] if found else 'Not found'}")
    assert found and found['name'] == "Updated Test Quiz"

    # 5. Add a test result for this category
    # We'll use user ID 5 which exists in the database
    result_data = {
        "userId": 5,
        "categoryId": cat_id,
        "categoryName": "Updated Test Quiz",
        "totalQuestions": 1,
        "questionsAttempted": 1,
        "correctAnswers": 1,
        "wrong_answers": 0,
        "score": 100,
        "timeElapsed": 10,
        "reviewData": []
    }
    res = requests.post(f"{BASE_URL}/results", json=result_data)
    print(f"Save Result: {res.status_code} - {res.text}")
    assert res.status_code == 201
    result_id = res.json().get('result_id')

    # 6. Delete category and verify cascading
    res = requests.delete(f"{BASE_URL}/admin/quizzes/{cat_id}")
    print(f"Delete Category: {res.status_code} - {res.text}")
    assert res.status_code == 200

    # 7. Verify result is gone (cascading delete check)
    res = requests.get(f"{BASE_URL}/results/5")
    results = res.json()
    result_found = any(r['id'] == result_id for r in results)
    print(f"Result still exists? {result_found}")
    assert not result_found

    print("\nAll verification steps passed successfully!")

if __name__ == "__main__":
    try:
        test_flows()
    except Exception as e:
        print(f"Verification failed: {e}")
