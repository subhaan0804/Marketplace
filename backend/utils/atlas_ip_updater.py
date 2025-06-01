import requests
from requests.auth import HTTPDigestAuth
import json
from datetime import datetime, timedelta
import pytz
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

# Configuration - Fetch from .env file
ATLAS_GROUP_ID = os.getenv("ATLAS_GROUP_ID")
ATLAS_PUBLIC_KEY = os.getenv("ATLAS_PUBLIC_KEY")
ATLAS_PRIVATE_KEY = os.getenv("ATLAS_PRIVATE_KEY")

# MongoDB Atlas API endpoint
API_BASE_URL = "https://cloud.mongodb.com/api/atlas/v1.0"

def get_public_ip():
    """Fetch the current public IP address."""
    try:
        response = requests.get("https://api.ipify.org")
        response.raise_for_status()
        return response.text
    except requests.RequestException as e:
        print(f"Error fetching public IP: {e}")
        return None

def add_ip_to_access_list(ip_address):
    """Add IP address to MongoDB Atlas access list with 24-hour expiration."""
    url = f"{API_BASE_URL}/groups/{ATLAS_GROUP_ID}/accessList"
    headers = {"Content-Type": "application/json"}
    
    # Set expiration to 24 hours from now using timezone-aware UTC
    expiration_time = (datetime.now(pytz.UTC) + timedelta(hours=24)).isoformat()
    
    payload = [{
        "ipAddress": ip_address,
        "comment": "Temporary IP access from Python script",
        "deleteAfterDate": expiration_time
    }]
    
    try:
        response = requests.post(
            url,
            auth=HTTPDigestAuth(ATLAS_PUBLIC_KEY, ATLAS_PRIVATE_KEY),
            headers=headers,
            json=payload
        )
        response.raise_for_status()
        print(f"Successfully added IP {ip_address} to Atlas access list. Expires: {expiration_time}")
    except requests.RequestException as e:
        print(f"Error adding IP to access list: {e}")
        print(f"Response: {response.text}")

def main():
    # Check if environment variables are set
    if not all([ATLAS_GROUP_ID, ATLAS_PUBLIC_KEY, ATLAS_PRIVATE_KEY]):
        print("Error: Missing required environment variables. Please set ATLAS_GROUP_ID, ATLAS_PUBLIC_KEY, and ATLAS_PRIVATE_KEY in .env file.")
        return
    
    ip_address = get_public_ip()
    if ip_address:
        add_ip_to_access_list(ip_address)
    else:
        print("Failed to retrieve public IP address.")

if __name__ == "__main__":
    main()