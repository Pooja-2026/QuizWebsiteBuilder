import requests

def test_delete(result_id):
    url = f"http://localhost:5000/api/results/{result_id}"
    print(f"Attempting to DELETE: {url}")
    try:
        response = requests.delete(url)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:
        test_delete(sys.argv[1])
    else:
        print("Please provide a result ID")
