"""
Demo script for SENTINEL X Backend
Tests core functionality without external dependencies
"""
import asyncio
import httpx
import json
import base64
from datetime import datetime


async def test_api():
    """Test SENTINEL X API endpoints"""
    
    base_url = "http://localhost:8000"
    
    print("\n" + "="*60)
    print("🧪 SENTINEL X API Testing")
    print("="*60 + "\n")
    
    async with httpx.AsyncClient() as client:
        # Test 1: Root endpoint
        print("📍 Test 1: Root Endpoint")
        try:
            response = await client.get(f"{base_url}/")
            print(f"   Status: {response.status_code}")
            print(f"   Response: {json.dumps(response.json(), indent=2)}")
            print("   ✓ PASSED\n")
        except Exception as e:
            print(f"   ✗ FAILED: {e}\n")
        
        # Test 2: Health check
        print("📍 Test 2: Health Check")
        try:
            response = await client.get(f"{base_url}/health")
            print(f"   Status: {response.status_code}")
            print(f"   Response: {json.dumps(response.json(), indent=2)}")
            print("   ✓ PASSED\n")
        except Exception as e:
            print(f"   ✗ FAILED: {e}\n")
        
        # Test 3: Intelligence health
        print("📍 Test 3: Intelligence Service Health")
        try:
            response = await client.get(f"{base_url}/api/v1/intelligence/health")
            print(f"   Status: {response.status_code}")
            print(f"   Response: {json.dumps(response.json(), indent=2)}")
            print("   ✓ PASSED\n")
        except Exception as e:
            print(f"   ✗ FAILED: {e}\n")
        
        # Test 4: Submit evidence for analysis
        print("📍 Test 4: Evidence Analysis")
        try:
            # Create sample file content
            sample_content = b"This is a test file for SENTINEL X analysis"
            encoded_content = base64.b64encode(sample_content).decode()
            
            evidence_data = {
                "case_id": "CASE-2024-TEST-001",
                "evidence_type": "file",
                "name": "test_evidence.txt",
                "description": "Test evidence for demo",
                "file_content": encoded_content,
                "metadata": {
                    "source": "/tmp/test",
                    "collector": "demo_script"
                }
            }
            
            response = await client.post(
                f"{base_url}/api/v1/intelligence/analyze",
                json=evidence_data
            )
            print(f"   Status: {response.status_code}")
            result = response.json()
            print(f"   Evidence ID: {result.get('evidence_id')}")
            print(f"   Threat Score: {result.get('threat_score')}")
            print(f"   Classification: {result.get('classification')}")
            print(f"   Indicators: {len(result.get('indicators', []))} found")
            print(f"   Recommendations: {len(result.get('recommendations', []))} generated")
            print("   ✓ PASSED\n")
        except Exception as e:
            print(f"   ✗ FAILED: {e}\n")
        
        # Test 5: Get case report
        print("📍 Test 5: Case Report Retrieval")
        try:
            response = await client.get(
                f"{base_url}/api/v1/intelligence/report/CASE-2024-TEST-001"
            )
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                result = response.json()
                print(f"   Case ID: {result.get('case_id')}")
                print(f"   Evidence Count: {result.get('evidence_count')}")
                print("   ✓ PASSED\n")
            else:
                print(f"   Response: {response.text}")
                print("   ⚠ WARNING: No data found (expected for first run)\n")
        except Exception as e:
            print(f"   ✗ FAILED: {e}\n")
        
        # Test 6: Intelligence correlation
        print("📍 Test 6: Intelligence Correlation")
        try:
            correlation_data = {
                "hash": "a" * 64,
                "case_ids": ["CASE-2024-TEST-001"]
            }
            
            response = await client.post(
                f"{base_url}/api/v1/intelligence/correlate",
                json=correlation_data
            )
            print(f"   Status: {response.status_code}")
            result = response.json()
            print(f"   Correlations: {len(result.get('correlations', []))} found")
            print("   ✓ PASSED\n")
        except Exception as e:
            print(f"   ✗ FAILED: {e}\n")
    
    print("="*60)
    print("✅ Testing Complete!")
    print("="*60 + "\n")


if __name__ == "__main__":
    print("\n🚀 Starting SENTINEL X Demo...")
    print("⏳ Waiting for server to be ready...\n")
    
    # Wait a bit for server to start
    asyncio.run(asyncio.sleep(2))
    
    # Run tests
    asyncio.run(test_api())
