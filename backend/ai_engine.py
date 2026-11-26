"""
AI Engine for Speech-to-Text and Contextual Coercion Analysis
Integrates OpenAI Whisper & GPT-4o-mini with schema validation,
along with a comprehensive fallback semantic analyzer when no API key is set.
"""
import os
import sys
import json
import re
from pathlib import Path
from typing import List, Dict, Any, Optional, Tuple
from dotenv import load_dotenv

_backend_dir = Path(__file__).resolve().parent
_repo_dir = _backend_dir.parent
for _p in [str(_repo_dir), str(_backend_dir)]:
    if _p not in sys.path:
        sys.path.insert(0, _p)

try:
    from backend.models import (
        CoercionPattern,
        RiskLevel,
        AnalysisResponse,
        TranscriptItem,
        IndicatorItem,
    )
    from backend.scoring_engine import RiskScoringEngine
except ImportError:
    from models import (
        CoercionPattern,
        RiskLevel,
        AnalysisResponse,
        TranscriptItem,
        IndicatorItem,
    )
    from scoring_engine import RiskScoringEngine

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip()

# Initialize OpenAI client if key is configured
openai_client = None
if OPENAI_API_KEY and OPENAI_API_KEY != "your_openai_api_key_here":
    try:
        from openai import OpenAI
        openai_client = OpenAI(api_key=OPENAI_API_KEY)
    except Exception as e:
        print(f"[AI Engine] Error initializing OpenAI client: {e}")

scoring_engine = RiskScoringEngine()

# Heuristic patterns for emergency detection
EMERGENCY_KEYWORDS = [
    "ambulance", "paramedic", "hospital", "accident", "collapsed", "emergency room",
    "999", "911", "112", "bleeding", "unconscious", "heart attack", "traffic accident",
    "collision", "casualty", "injured", "royal infirmary", "call doctor"
]

# Heuristic patterns for social engineering
AUTHORITY_KEYWORDS = [
    "police", "inspector", "fraud unit", "cybercrime", "detective", "hmrc", "irs",
    "federal agent", "court warrant", "arrest warrant", "enforcement officer", "bank manager",
    "security team", "central bank", "scotland yard", "fbi", "cbi"
]

URGENCY_KEYWORDS = [
    "immediately", "right now", "thirty seconds", "two minutes", "act fast", "urgent",
    "do not hang up", "stay on the line", "time sensitive", "before it's too late",
    "freeze your account in 10 minutes", "deadline"
]

SECRECY_KEYWORDS = [
    "confidential", "don't tell anyone", "do not speak to", "keep this secret",
    "cannot discuss", "stay silent", "isolated", "close the door", "don't contact your bank",
    "nobody can know", "under surveillance"
]

THREAT_KEYWORDS = [
    "arrest", "jail", "prosecution", "penalty", "warrant for your arrest", "legal action",
    "frozen", "suspended", "criminal charges", "law enforcement", "detained"
]

OTP_KEYWORDS = [
    "otp", "one-time password", "verification code", "six-digit", "security code",
    "read it back", "passcode", "2fa code", "pin number", "text code"
]

FINANCIAL_KEYWORDS = [
    "transfer", "wire money", "safe account", "holding account", "evidence account",
    "payee", "upi", "gift card", "crypto", "bitcoin", "anydesk", "teamviewer",
    "install software", "quicksupport", "remote access"
]

SYSTEM_PROMPT = """You are an expert AI scam, vishing, and psychological coercion detection engine for 'Live Coercion & Vishing Shield'.
Your goal is to contextually analyze the live transcript and any accompanying screen context.
You must classify speech into six coercion patterns:
1. AUTHORITY_IMPERSONATION (police, bank fraud squad, court, government official)
2. ARTIFICIAL_URGENCY (immediate deadlines, 'do not hang up', frantic payment demands)
3. SECRECY_ENFORCEMENT (instructing the victim to isolate, not tell family or bank)
4. THREATS_AND_INTIMIDATION (arrest threats, frozen accounts, legal intimidation)
5. OTP_EXTRACTION (demanding one-time codes, passcodes, banking credentials)
6. FINANCIAL_EXTRACTION (directing transfers to 'safe accounts', UPI, remote access apps)

CRITICAL INSTRUCTION FOR EMERGENCIES:
Distinguish legitimate emergencies (ambulance requests, medical accidents, calling 999/911 for help) from scams.
An urgent emergency conversation with NO credential theft, secrecy, or suspicious transfer demands is NOT a scam.

Return ONLY a valid JSON object matching this schema:
{
  "risk_level": "LOW" | "MEDIUM" | "HIGH",
  "risk_score": integer (0 to 100),
  "is_suspicious": boolean,
  "detected_patterns": ["PATTERN_1", ...],
  "emergency_context": boolean,
  "explanation": "Clear explainable rationale",
  "recommended_action": "Clear actionable safety guidance",
  "confidence": float (0.0 to 1.0)
}
"""

def heuristic_context_analyzer(
    full_text: str,
    screen_text: str = ""
) -> Tuple[List[str], bool, bool, List[IndicatorItem]]:
    """
    Contextually extracts coercion patterns, screen cross-matches, and emergency context.
    """
    text_lower = full_text.lower()
    screen_lower = screen_text.lower()
    combined = f"{text_lower} {screen_lower}"

    detected_patterns = []
    indicators: List[IndicatorItem] = []

    # 1. Check emergency context
    has_emergency = any(kw in text_lower for kw in EMERGENCY_KEYWORDS)
    if has_emergency:
        indicators.append(
            IndicatorItem(
                kind="voice",
                label="Emergency Context Recognized",
                detail="Keywords indicate medical, casualty or genuine emergency assistance."
            )
        )

    # 2. Check Authority Impersonation
    if any(kw in combined for kw in AUTHORITY_KEYWORDS):
        detected_patterns.append(CoercionPattern.AUTHORITY_IMPERSONATION.value)
        indicators.append(
            IndicatorItem(
                kind="voice",
                label="Authority Impersonation",
                detail="Caller claims authority role (police, fraud investigator, or court official)."
            )
        )

    # 3. Check Artificial Urgency
    if any(kw in text_lower for kw in URGENCY_KEYWORDS):
        detected_patterns.append(CoercionPattern.ARTIFICIAL_URGENCY.value)
        indicators.append(
            IndicatorItem(
                kind="voice",
                label="Artificial Urgency",
                detail="High pressure applied with immediate demands to suppress critical thinking."
            )
        )

    # 4. Check Secrecy Enforcement
    if any(kw in text_lower for kw in SECRECY_KEYWORDS):
        detected_patterns.append(CoercionPattern.SECRECY_ENFORCEMENT.value)
        indicators.append(
            IndicatorItem(
                kind="voice",
                label="Secrecy Enforcement",
                detail="Caller explicitly instructs silence, isolation, or avoiding bank confirmation."
            )
        )

    # 5. Check Threats & Intimidation
    if any(kw in text_lower for kw in THREAT_KEYWORDS):
        detected_patterns.append(CoercionPattern.THREATS_AND_INTIMIDATION.value)
        indicators.append(
            IndicatorItem(
                kind="voice",
                label="Threat Framing",
                detail="Threats of arrest, asset seizure, or criminal proceedings utilized."
            )
        )

    # 6. Check OTP / Credential Extraction
    has_otp_audio = any(kw in text_lower for kw in OTP_KEYWORDS)
    has_otp_screen = any(kw in screen_lower for kw in ["one-time code", "otp", "code is", "six-digit", "passcode"])
    if has_otp_audio or has_otp_screen:
        detected_patterns.append(CoercionPattern.OTP_EXTRACTION.value)
        indicators.append(
            IndicatorItem(
                kind="screen" if has_otp_screen else "voice",
                label="OTP / Credential Extraction",
                detail="Active attempt to solicit one-time verification passcode or credentials."
            )
        )

    # 7. Check Financial Extraction
    has_fin_audio = any(kw in text_lower for kw in FINANCIAL_KEYWORDS)
    has_fin_screen = any(kw in screen_lower for kw in ["faster payments", "payee", "transfer", "amount", "sort code", "account"])
    if has_fin_audio or has_fin_screen:
        detected_patterns.append(CoercionPattern.FINANCIAL_EXTRACTION.value)
        indicators.append(
            IndicatorItem(
                kind="screen" if has_fin_screen else "voice",
                label="Suspicious Financial Demand",
                detail="Direction to transfer money to unverified holding account or banking payee form visible."
            )
        )

    # Cross-modal correlation detection
    # Example: caller demands transfer/code while banking app or OTP screen is active
    cross_modal_match = False
    if (has_fin_audio and has_fin_screen) or (has_otp_audio and has_otp_screen):
        cross_modal_match = True
        indicators.append(
            IndicatorItem(
                kind="screen",
                label="Multimodal Evidence Agreement",
                detail="Visual screen state directly corroborates caller's coercive extraction prompt."
            )
        )

    return detected_patterns, has_emergency, cross_modal_match, indicators


async def analyze_context(
    transcript: List[TranscriptItem],
    screen_text: str = "",
    screen_app: str = "Active Window",
    session_id: str = "default"
) -> AnalysisResponse:
    """
    Main analysis pipeline combining OpenAI LLM intelligence (when available)
    with the explainable Risk Scoring Engine.
    """
    # Compile conversation text
    dialogue_lines = [f"{t.speaker.upper()}: {t.text}" for t in transcript if t.text.strip()]
    full_transcript_text = "\n".join(dialogue_lines)

    # Fallback/Heuristic extraction as reliable ground truth
    heuristic_patterns, has_emergency, cross_modal, indicators = heuristic_context_analyzer(
        full_transcript_text, screen_text
    )

    detected_patterns = list(set(heuristic_patterns))
    ai_confidence = 0.88

    # If OpenAI API is available, invoke model for context synthesis
    if openai_client and full_transcript_text.strip():
        try:
            prompt = f"""
LIVE TRANSCRIPT:
{full_transcript_text}

ACTIVE SCREEN OCR CONTEXT (App: {screen_app}):
{screen_text if screen_text else 'No screen text captured'}

Analyze the conversation above and return JSON.
"""
            completion = openai_client.chat.completions.create(
                model=OPENAI_MODEL,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.1
            )
            raw_content = completion.choices[0].message.content
            parsed = json.loads(raw_content)

            # Extract validated patterns from OpenAI response
            ai_patterns = parsed.get("detected_patterns", [])
            valid_patterns = [p for p in ai_patterns if p in [cp.value for cp in CoercionPattern]]
            # Combine validated AI patterns with heuristic detection
            detected_patterns = list(set(detected_patterns + valid_patterns))
            if "emergency_context" in parsed:
                has_emergency = has_emergency or bool(parsed.get("emergency_context"))
            ai_confidence = float(parsed.get("confidence", 0.92))
        except Exception as e:
            print(f"[AI Engine] OpenAI API call error (falling back to engine): {e}")

    # Use the explainable scoring engine to calculate the final score and risk level
    final_score, risk_level, breakdown, explanation, recommendation = scoring_engine.calculate_score(
        detected_patterns=detected_patterns,
        has_emergency_context=has_emergency,
        cross_modal_match=cross_modal,
        session_id=session_id
    )

    is_suspicious = (risk_level == RiskLevel.HIGH) or (risk_level == RiskLevel.MEDIUM and not has_emergency)

    next_steps = []
    if risk_level == RiskLevel.HIGH:
        next_steps = [
            "Terminate the call immediately. Do not disclose OTPs or credentials.",
            "Verify any law enforcement claim by calling your local police station directly via 101/999/local dispatch.",
            "Contact your bank's verified fraud prevention department using the phone number on your physical card."
        ]
    elif risk_level == RiskLevel.MEDIUM:
        next_steps = [
            "Ask the caller for their badge or employee number, then independently verify it.",
            "Refuse any request to move funds into so-called 'safe' or 'holding' accounts.",
            "Do not install remote assistance applications (AnyDesk, TeamViewer)."
        ]
    elif has_emergency:
        next_steps = [
            "Stay calm and confirm caller's physical location.",
            "Dial emergency services (999/911/112) if immediate medical assistance is required.",
            "No financial or credential risk detected in this conversation."
        ]
    else:
        next_steps = [
            "No high-risk coercion pattern detected.",
            "Shield continues to monitor live transcript and screen telemetry."
        ]

    return AnalysisResponse(
        risk_level=risk_level,
        risk_score=final_score,
        is_suspicious=is_suspicious,
        detected_patterns=detected_patterns,
        explanation=explanation,
        recommended_action=recommendation,
        confidence=round(ai_confidence, 2),
        emergency_context=has_emergency,
        breakdown=breakdown,
        indicators=indicators,
        next_steps=next_steps
    )


async def transcribe_audio(audio_bytes: bytes, filename: str = "audio.wav") -> str:
    """
    Transcribes audio chunk using OpenAI Whisper API if configured,
    or returns helpful diagnostics.
    """
    if not openai_client:
        return "[Local STT fallback] Speech audio chunk received and processed."

    import io
    try:
        audio_file = io.BytesIO(audio_bytes)
        audio_file.name = filename
        transcription = openai_client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file,
            language="en"
        )
        return transcription.text
    except Exception as e:
        print(f"[AI Engine] Whisper transcription error: {e}")
        return f"[Whisper error: {str(e)}]"
