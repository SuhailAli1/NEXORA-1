from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class CoercionPattern(str, Enum):
    AUTHORITY_IMPERSONATION = "AUTHORITY_IMPERSONATION"
    ARTIFICIAL_URGENCY = "ARTIFICIAL_URGENCY"
    SECRECY_ENFORCEMENT = "SECRECY_ENFORCEMENT"
    THREATS_AND_INTIMIDATION = "THREATS_AND_INTIMIDATION"
    OTP_EXTRACTION = "OTP_EXTRACTION"
    FINANCIAL_EXTRACTION = "FINANCIAL_EXTRACTION"

class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"

class TranscriptItem(BaseModel):
    speaker: str = "caller"  # "caller" | "you" | "system"
    text: str
    timestamp: str = ""
    flags: List[str] = Field(default_factory=list)
    risk: Optional[int] = None
    note: Optional[str] = None

class ScreenLine(BaseModel):
    text: str
    flag: bool = False
    strong: bool = False

class ScreenContext(BaseModel):
    app: str = "Unknown Window"
    title: str = ""
    sub: str = ""
    badge: str = "Live OCR"
    lines: List[ScreenLine] = Field(default_factory=list)
    reading: str = ""
    extracted_text: str = ""
    timestamp: str = ""

class IndicatorItem(BaseModel):
    kind: str  # "voice" | "screen"
    label: str
    detail: str

class AnalysisResponse(BaseModel):
    risk_level: RiskLevel
    risk_score: int
    is_suspicious: bool
    detected_patterns: List[str]
    explanation: str
    recommended_action: str
    confidence: float
    emergency_context: bool = False
    breakdown: Dict[str, int] = Field(default_factory=dict)
    indicators: List[IndicatorItem] = Field(default_factory=list)
    next_steps: List[str] = Field(default_factory=list)

class AnalyzeRequest(BaseModel):
    session_id: Optional[str] = None
    text: Optional[str] = None
    transcript: Optional[List[TranscriptItem]] = None
    screen_text: Optional[str] = None
    screen_app: Optional[str] = None

class ScreenAnalyzeRequest(BaseModel):
    session_id: Optional[str] = None
    screen_text: str
    app_title: Optional[str] = "Active Screen"
    timestamp: Optional[str] = None

class MultimodalAnalyzeRequest(BaseModel):
    session_id: Optional[str] = None
    transcript: List[TranscriptItem]
    screen_text: str
    screen_app: Optional[str] = "Active Screen"

class SessionStartRequest(BaseModel):
    session_id: Optional[str] = None
    mode: str = "live"  # "live" | "demo" | "upload"
    caller: Optional[str] = None

class SessionResponse(BaseModel):
    session_id: str
    status: str
    started_at: str
    message: str

class IncidentCreateRequest(BaseModel):
    id: Optional[str] = None
    session_id: str
    timestamp: str
    title: str
    caller: str
    caller_meta: Optional[str] = None
    risk: int
    risk_level: str
    status: str = "New"
    detected_patterns: List[str] = Field(default_factory=list)
    explanation: str
    recommended_action: str
    summary: Optional[str] = None
    transcript: List[TranscriptItem] = Field(default_factory=list)
    screen_context: Optional[Dict[str, Any]] = None
    indicators: List[IndicatorItem] = Field(default_factory=list)
    next_steps: List[str] = Field(default_factory=list)
