import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_register():
    print("\nAttempting to register user...")
    url = f"{BASE_URL}/register"
    payload = {
        "name": "Test User API",
        "email": "testapi@example.com",
        "password": "password123"
    }
    
    try:
        response = requests.post(url, json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 201:
            return response.json()['user']['id']
        elif response.status_code == 400 and "Email already registered" in response.text:
             # If user exists, try to login to get ID
             print("User already exists, logging in...")
             return test_login()
        return None
    except Exception as e:
        print(f"Error registering: {e}")
        return None

def test_login():
    url = f"{BASE_URL}/login"
    payload = {
        "email": "testapi@example.com",
        "password": "password123"
    }
    try:
        response = requests.post(url, json=payload)
        if response.status_code == 200:
            return response.json()['user']['id']
    except Exception:
        pass
    return None

def test_save_result(user_id):
    print(f"\nAttempting to save result for user {user_id}...")
    url = f"{BASE_URL}/results"
    
    # Payload matching the structure in QuizPage.tsx
    payload = {
        "userId": user_id,
        "categoryId": "python",
        "categoryName": "Python Programming",
        "totalQuestions": 10,
        "questionsAttempted": 10,
        "correctAnswers": 8,
        "wrong_answers": 2,
        "score": 80,
        "timeElapsed": 120,
        "reviewData": []
    }
    
    try:
        response = requests.post(url, json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
    except Exception as e:
        print(f"Error saving result: {e}")

if __name__ == "__main__":
    user_id = test_register()
    if user_id:
        test_save_result(user_id)
    else:
        print("Could not proceed with result test because registration/login failed.")
