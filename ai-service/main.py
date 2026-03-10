from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
import torch
import re
from typing import Dict, Any
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

# Load models
try:
    # Phishing detection model
    phishing_tokenizer = AutoTokenizer.from_pretrained("ealvaradob/phishing-email-detection")
    phishing_model = AutoModelForSequenceClassification.from_pretrained("ealvaradob/phishing-email-detection")

    # General text classification for scam detection
    scam_classifier = pipeline("text-classification",
                              model="martin-ha/toxic-comment-model",
                              return_all_scores=True)

    logger.info("AI models loaded successfully")
except Exception as e:
    logger.error(f"Error loading models: {e}")
    phishing_tokenizer = None
    phishing_model = None
    scam_classifier = None

class AnalysisRequest(BaseModel):
    text: str
    type: str = "auto"  # url, email, phone, text, auto

class AnalysisResponse(BaseModel):
    risk: str  # low, medium, high
    confidence: float
    message: str
    analysis: Dict[str, Any]

def analyze_text(text: str) -> Dict[str, Any]:
    """Analyze text for scam patterns"""
    if not scam_classifier:
        return {"risk": "unknown", "confidence": 0.0, "patterns": []}

    try:
        results = scam_classifier(text)
        # Simplified analysis - in production, use more sophisticated logic
        toxic_score = max([r['score'] for r in results[0] if r['label'] == 'toxic'], default=0)

        suspicious_patterns = [
            r'\b(?:scam|fraud|phishing|malware|hack|virus)\b',
            r'\b(?:bitcoin|crypto|investment|prize|lottery)\b',
            r'\b(?:urgent|immediate|limited.time|act.now)\b',
            r'\b(?:bank|account|password|login|verify)\b',
            r'(?:http|https|www\.|\.com|\.net|\.org)',
            r'\b\d{10,12}\b',  # Phone numbers
        ]

        pattern_matches = []
        for pattern in suspicious_patterns:
            if re.search(pattern, text, re.IGNORECASE):
                pattern_matches.append(pattern)

        risk_score = min(1.0, (len(pattern_matches) * 0.2) + toxic_score)

        if risk_score > 0.7:
            risk = "high"
        elif risk_score > 0.4:
            risk = "medium"
        else:
            risk = "low"

        return {
            "risk": risk,
            "confidence": risk_score,
            "patterns": pattern_matches,
            "toxic_score": toxic_score
        }
    except Exception as e:
        logger.error(f"Text analysis error: {e}")
        return {"risk": "unknown", "confidence": 0.0, "patterns": [], "error": str(e)}

def analyze_url(url: str) -> Dict[str, Any]:
    """Analyze URL for phishing/malware"""
    suspicious_tlds = ['.xyz', '.top', '.club', '.online', '.site', '.tech']
    suspicious_keywords = ['scam', 'fraud', 'phish', 'malware', 'hack', 'virus', 'crypto', 'prize']

    risk_score = 0.0
    reasons = []

    # Check TLD
    for tld in suspicious_tlds:
        if url.endswith(tld):
            risk_score += 0.3
            reasons.append(f"Suspicious TLD: {tld}")

    # Check for suspicious keywords
    for keyword in suspicious_keywords:
        if keyword in url.lower():
            risk_score += 0.2
            reasons.append(f"Suspicious keyword: {keyword}")

    # Check URL length (long URLs can hide malicious content)
    if len(url) > 100:
        risk_score += 0.1
        reasons.append("Unusually long URL")

    # Check for IP address instead of domain
    if re.match(r'http[s]?://\d+\.\d+\.\d+\.\d+', url):
        risk_score += 0.4
        reasons.append("IP address in URL")

    risk = "high" if risk_score > 0.5 else "medium" if risk_score > 0.2 else "low"

    return {
        "risk": risk,
        "confidence": min(1.0, risk_score),
        "reasons": reasons
    }

def analyze_email(email: str) -> Dict[str, Any]:
    """Analyze email content for phishing"""
    if not phishing_tokenizer or not phishing_model:
        return analyze_text(email)  # Fallback to text analysis

    try:
        inputs = phishing_tokenizer(email, return_tensors="pt", truncation=True, max_length=512)
        with torch.no_grad():
            outputs = phishing_model(**inputs)
            probabilities = torch.softmax(outputs.logits, dim=1)
            phishing_prob = probabilities[0][1].item()

        risk = "high" if phishing_prob > 0.8 else "medium" if phishing_prob > 0.5 else "low"

        return {
            "risk": risk,
            "confidence": phishing_prob,
            "model": "phishing-email-detection"
        }
    except Exception as e:
        logger.error(f"Email analysis error: {e}")
        return analyze_text(email)  # Fallback

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_content(request: AnalysisRequest):
    try:
        text = request.text.strip()
        if not text:
            raise HTTPException(status_code=400, detail="Text cannot be empty")

        analysis_result = {}

        if request.type == "url" or (request.type == "auto" and (text.startswith("http") or "://" in text)):
            analysis_result = analyze_url(text)
            message = f"URL analysis: {analysis_result.get('risk', 'unknown')} risk"
            if 'reasons' in analysis_result:
                message += f" - {', '.join(analysis_result['reasons'][:3])}"

        elif request.type == "email" or (request.type == "auto" and "@" in text and "." in text.split("@")[1]):
            analysis_result = analyze_email(text)
            message = f"Email analysis: {analysis_result.get('risk', 'unknown')} risk"

        else:
            analysis_result = analyze_text(text)
            message = f"Text analysis: {analysis_result.get('risk', 'unknown')} risk"
            if 'patterns' in analysis_result and analysis_result['patterns']:
                message += f" - Detected patterns: {', '.join(analysis_result['patterns'][:3])}"

        return AnalysisResponse(
            risk=analysis_result.get('risk', 'unknown'),
            confidence=analysis_result.get('confidence', 0.0),
            message=message,
            analysis=analysis_result
        )

    except Exception as e:
        logger.error(f"Analysis error: {e}")
        raise HTTPException(status_code=500, detail="Analysis failed")

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "models_loaded": {
            "phishing_detector": phishing_tokenizer is not None,
            "scam_classifier": scam_classifier is not None
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)