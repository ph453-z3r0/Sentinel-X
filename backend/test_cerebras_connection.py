import httpx
import asyncio
import os
import time

URL = "https://api.cerebras.ai/v1/chat/completions"
API_KEY = "csk-ycp5nf6vn9kmj6mevhc9xxwefhfjtwf94k6d528r3h6wedpy" # Hardcoded from settings for test

async def test_connection():
    print(f"Testing access to {URL}...")
    
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "model": "llama-3.3-70b",
        "messages": [{"role": "user", "content": "ping"}],
        "max_tokens": 10
    }

    start = time.time()
    try:
        # Default client
        print("\n--- Attempt 1: Default AsyncClient ---")
        async with httpx.AsyncClient() as client:
            response = await client.post(URL, headers=headers, json=payload, timeout=10.0)
            print(f"Status: {response.status_code}")
            print(f"Response: {response.text[:200]}")
            
    except Exception as e:
        print(f"Attempt 1 Failed: {e}")
    print(f"Time taken: {time.time() - start:.2f}s")

    # Force IPv4 if possible (httpx doesn't have a direct flag easily exposed without custom transport, 
    # but let's see if the first one timed out).
    
    # Try generic google to compare
    try:
        print("\n--- Attempt 2: Google Check ---")
        async with httpx.AsyncClient() as client:
            resp = await client.get("https://www.google.com", timeout=5.0)
            print(f"Google Status: {resp.status_code}")
    except Exception as e:
        print(f"Google Check Failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_connection())
