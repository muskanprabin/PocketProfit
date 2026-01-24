import requests
import json

BASE_URL = "http://localhost:5000"

def test_endpoints():
    print("Testing PocketProfit API...")
    
    # Test home endpoint
    response = requests.get(BASE_URL)
    print(f"Home: {response.status_code} - {response.json()}")
    
    # Test register
    register_data = {
        "name": "Test Vendor",
        "email": "test@vendor.com",
        "password": "test123",
        "business_type": "food_stall"
    }
    
    response = requests.post(f"{BASE_URL}/api/register", json=register_data)
    print(f"Register: {response.status_code} - {response.json()}")
    
    # Test login
    login_data = {
        "email": "test@vendor.com",
        "password": "test123"
    }
    
    response = requests.post(f"{BASE_URL}/api/login", json=login_data)
    print(f"Login: {response.status_code} - {response.json()}")

if __name__ == "__main__":
    test_endpoints()