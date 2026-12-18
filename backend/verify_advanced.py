import requests
import json

BASE_URL = "http://localhost:5000/api"

def verify_advanced_features():
    print("Verifying Advanced Features...")
    
    user_id = 11 # Using a test user
    
    # 1. Update Interests
    print("1. Updating User Interests...")
    res = requests.put(f"{BASE_URL}/user/interests/{user_id}", json={"interests": "React, Hooks, UI design"})
    print(f"Update Interests: {res.status_code}")
    
    # 2. Get Recommendations
    print("2. Fetching Recommendations...")
    res = requests.get(f"{BASE_URL}/user/recommendations/{user_id}")
    print(f"Recommendations Status: {res.status_code}")
    recommendations = res.json()
    print(f"Count: {len(recommendations)}")
    
    if recommendations:
        for rec in recommendations:
            print(f"- {rec['name']}: {rec['reason']}")
            
    print("\nAdvanced Features Verification Complete!")

if __name__ == "__main__":
    verify_advanced_features()
