
import aiohttp
import asyncio
from typing import Dict, Any, Optional
from config.settings import settings

class OSINTCollector:
    """
    Collector for External Intelligence APIs (VirusTotal, Cisco Talos, etc.)
    """

    async def get_reputation(self, ioc: str, ioc_type: str) -> Dict[str, Any]:
        """
        Aggregate reputation from configured sources.
        """
        results = {
            "virustotal": await self._query_virustotal(ioc, ioc_type),
            "abuseipdb": await self._query_abuseipdb(ioc, ioc_type),
            "talos": await self._query_talos(ioc, ioc_type),
            "ipqualityscore": await self._query_ipqs(ioc, ioc_type),
            "cybercheck360": await self._query_cybercheck360(ioc, ioc_type),
        }
        return results

    async def _query_virustotal(self, ioc: str, ioc_type: str) -> Dict[str, Any]:
        if not settings.VIRUSTOTAL_API_KEY:
            return {"error": "API key not configured", "valid": False}

        url = f"https://www.virustotal.com/api/v3/ip_addresses/{ioc}" if ioc_type == "ip" else \
              f"https://www.virustotal.com/api/v3/domains/{ioc}" if ioc_type == "domain" else \
              f"https://www.virustotal.com/api/v3/files/{ioc}" if ioc_type == "hash" else None
              
        if not url:
            return {"error": "Unsupported type for VT", "valid": False}

        headers = {
            "x-apikey": settings.VIRUSTOTAL_API_KEY
        }

        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers=headers) as response:
                    if response.status == 200:
                        data = await response.json()
                        stats = data.get("data", {}).get("attributes", {}).get("last_analysis_stats", {})
                        return {
                            "valid": True,
                            "malicious": stats.get("malicious", 0),
                            "suspicious": stats.get("suspicious", 0),
                            "harmless": stats.get("harmless", 0),
                            "reputation": data.get("data", {}).get("attributes", {}).get("reputation", 0)
                        }
                    else:
                         return {"error": f"VT API Error {response.status}", "valid": False}
        except Exception as e:
            return {"error": str(e), "valid": False}

    async def _query_talos(self, ioc: str, ioc_type: str) -> Dict[str, Any]:
        """
        Talos Intelligence (Web Check Only).
        Since Talos has no public API, we return the lookup URL for manual verification.
        """
        return {
            "valid": True,
            "message": "Manual Check Required (No Public API)",
            "lookup_url": f"https://talosintelligence.com/reputation_center/lookup?search={ioc}"
        }

    async def _query_abuseipdb(self, ioc: str, ioc_type: str) -> Dict[str, Any]:
        """
        AbuseIPDB Scraper (Web Check).
        """
        if ioc_type != "ip":
            return {"error": "AbuseIPDB only supports IPs", "valid": False}

        url = f"https://www.abuseipdb.com/check/{ioc}"
        
        # Try scraping basic info
        try:
             headers = {
                 "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
             }
             async with aiohttp.ClientSession() as session:
                  async with session.get(url, headers=headers) as response:
                       if response.status == 200:
                            html = await response.text()
                            from bs4 import BeautifulSoup
                            soup = BeautifulSoup(html, 'lxml')
                            
                            # Try to find the score in the page
                            # AbuseIPDB usually has structure like <b>Confidence of Abuse is:</b> ... <b>50%</b>
                            score_tag = soup.find('b', string=lambda text: text and 'Abuse Confidence Score:' in text)
                            score = "Unknown"
                            if score_tag:
                                 # Traverse to next element usually
                                 score = "Check URL" # It's hard to parse reliably without rigid structure
                            
                            desc = soup.title.string if soup.title else "AbuseIPDB Check"
                            
                            return {
                                "valid": True,
                                "message": "Scraped Public Page",
                                "page_title": desc,
                                "check_url": url
                            }
                       else:
                            return {"valid": True, "message": "Scrape Blocked - Manual Check", "check_url": url}
        except Exception as e:
            return {"valid": True, "message": f"Scrape Failed ({str(e)}) - Manual Check", "check_url": url}

    async def _query_ipqs(self, ioc: str, ioc_type: str) -> Dict[str, Any]:
        """
        IPQualityScore (Web Link / Basic Scrape).
        """
        if ioc_type != "ip":
             # IPQS free check is mostly for IPs on the web interface
             return {"error": "Scraper only implements IP check", "valid": False}
        
        url = f"https://www.ipqualityscore.com/free-ip-lookup-proxy-vpn-test/lookup/{ioc}"
        
        return {
            "valid": True,
            "message": "Manual Check Required (Anti-Scraping Active)",
            "check_url": url
        }

    async def _query_cybercheck360(self, ioc: str, ioc_type: str) -> Dict[str, Any]:
         # Removed as per request (unavailable)
         return {"error": "Service Unavailable", "valid": False}



osint_collector = OSINTCollector()
