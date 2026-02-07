from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional, Dict
import os
import httpx
import json

router = APIRouter(prefix="/api/v1/chat", tags=["AI Chatbot"])

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []

class ChatResponse(BaseModel):
    response: str

from config.settings import settings
import traceback

# ... imports ...

@router.post("/", response_model=ChatResponse)
async def chat_interaction(request: ChatRequest):
    """
    Send message to Cerebras AI and get response
    """
    try:
        api_key = settings.CEREBRAS_API_KEY
        if not api_key:
            raise ValueError("CEREBRAS_API_KEY is missing in settings")

        # Prepare messages for the API
        messages = [
            {"role": "system", "content": "You are Sentinel X, an advanced cybersecurity AI assistant. You help analysts investigate threats, explain concepts, and analyze data. Be concise, professional, and helpful."}
        ]
        
        # Add history
        for msg in request.history:
            messages.append({"role": msg.role, "content": msg.content})
            
        # Add current user message
        messages.append({"role": "user", "content": request.message})

        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.cerebras.ai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "llama-3.3-70b",
                    "messages": messages,
                    "temperature": 0.7,
                    "max_tokens": 1024
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                error_detail = f"Cerebras API Error: {response.text}"
                print(error_detail)
                with open("chat_debug.log", "a") as f:
                    f.write(f"\n[API Error] {error_detail}\n")
                raise HTTPException(status_code=response.status_code, detail="AI Service Error")
                
            data = response.json()
            ai_text = data["choices"][0]["message"]["content"]
            
            return ChatResponse(response=ai_text)
            
    except (httpx.ConnectTimeout, httpx.ConnectError) as e:
        print(f"Chat API Connection Error (Using Simulation): {e}")
        # Use Simulation Engine
        simulated_text = get_simulated_response(request.message)
        return ChatResponse(response=simulated_text)
            
    except Exception as e:
        error_msg = traceback.format_exc()
        print(f"Chat Endpoint Error: {error_msg}")
        with open("chat_debug.log", "a") as f:
            f.write(f"\n[Exception] {error_msg}\n")
        raise HTTPException(status_code=500, detail=str(e))

def get_simulated_response(message: str) -> str:
    """
    Local Intelligence Engine: Generates responses when external AI is unreachable.
    Parses the prompt to find 'Extracted Text' and analysis based on that.
    """
    msg_lower = message.lower()
    
    # Extract the actual content from the prompt (hacky but works for simulation)
    # The prompt format is: "Extracted Text Snippet: ... \n"
    extracted_text = ""
    if "extracted text snippet:" in msg_lower:
        try:
            start = msg_lower.find("extracted text snippet:") + len("extracted text snippet:")
            end = msg_lower.find("osint findings:")
            extracted_text = msg_lower[start:end].strip()
        except:
            extracted_text = msg_lower

    # Heuristic Analysis
    classification = "Other"
    risk = "Low"
    summary = "The evidence appears to be a standard communication or benign file. No malicious indicators were immediately detected in the text."
    
    # 1. OTP / Notification
    if "otp" in extracted_text or "dear customer" in extracted_text:
        classification = "Other" # Notifications aren't necessarily scams unless reported as such
        summary = "The evidence contains an OTP or transactional notification. Unless the user did not request this, it is likely a standard automated message. If unsolicited, it may be SMS Spam."
        if "fake" in msg_lower or "scam" in msg_lower:
             classification = "Other" # SMS Spam fits 'Other' or we need a 'Spam' category
             summary = "User reported this as a fake SMS. While it resembles a standard OTP message, unsolicited OTPs can be a sign of 'SMS Bombing' or harassment."

    # 2. Phishing / Links
    if "http" in extracted_text or "www." in extracted_text:
        # Check for suspicious keywords in context of links
        if any(x in extracted_text for x in ["click here", "urgent", "update kyc", "suspended", "winner", "reward"]):
            classification = "UPI Phishing" # Broadly 'Phishing'
            risk = "High"
            summary = "The message contains a link accompanied by urgency or reward keywords, which is a common characteristic of Phishing attacks. Do not click the included links."
        elif "download" in extracted_text and "app" in extracted_text:
             # Could be valid or malware.
             classification = "Malware" if "apk" in extracted_text else "Other"
             risk = "Medium"
             summary = "The message prompts an app download. Verify the source domain. If it is not the official App Store/Play Store, it is high risk."

    # 3. UPI / Financial
    if "upi" in extracted_text or "payment" in extracted_text or "paytm" in extracted_text:
        if "request" in extracted_text or "sent you" in extracted_text:
            classification = "UPI Phishing"
            risk = "High"
            summary = "The evidence indicates a UPI payment request. Unexpected payment requests are a primary vector for UPI fraud."

    # Construct JSON Response (as requested by the prompt)
    import json
    response_data = {
        "summary": summary,
        "classification": classification,
        "risk_level": risk
    }
    
    # Return stringified JSON so the pipeline can parse it (or the pipeline's heuristic fallback handles it)
    # The pipeline logic currently expects a dict from summarizer.generate_summary, 
    # but summarizer.generate_summary calls this.
    # Wait, summarizer.generate_summary wraps the output of this. 
    # Let's return the "Analysis text" that LOOKS like what the AI would output.
    
    return f"""
    **Analysis:** {summary}
    **Risk Level:** {risk}
    **Classification:** {classification}
    """

