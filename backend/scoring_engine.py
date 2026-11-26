"""
Scoring and Context Analysis Engine
Calculates explainable risk scores with evidence deduplication,
cross-modal correlation, and emergency context awareness.
"""
from typing import List, Dict, Any, Tuple
from backend.models import CoercionPattern, RiskLevel, IndicatorItem

# Pattern weights per specification
PATTERN_WEIGHTS = {
    CoercionPattern.AUTHORITY_IMPERSONATION.value: 15,
    CoercionPattern.ARTIFICIAL_URGENCY.value: 15,
    CoercionPattern.SECRECY_ENFORCEMENT.value: 20,
    CoercionPattern.THREATS_AND_INTIMIDATION.value: 15,
    CoercionPattern.OTP_EXTRACTION.value: 30,
    CoercionPattern.FINANCIAL_EXTRACTION.value: 30,
}

# High-risk extraction patterns that cannot be suppressed by emergency context
EXTRACTION_PATTERNS = {
    CoercionPattern.OTP_EXTRACTION.value,
    CoercionPattern.FINANCIAL_EXTRACTION.value,
}

class RiskScoringEngine:
    def __init__(self):
        # Keeps seen pattern evidence per session to avoid duplicate counts
        self.session_evidence: Dict[str, Dict[str, Any]] = {}

    def reset_session(self, session_id: str):
        if session_id in self.session_evidence:
            del self.session_evidence[session_id]

    def calculate_score(
        self,
        detected_patterns: List[str],
        has_emergency_context: bool,
        cross_modal_match: bool = False,
        screen_flags: List[str] = None,
        session_id: str = "default",
    ) -> Tuple[int, RiskLevel, Dict[str, int], str, str]:
        """
        Calculates deduplicated risk score, risk level, breakdown, and explanation.
        """
        screen_flags = screen_flags or []
        
        # Deduplicate patterns: only count each unique pattern once
        unique_patterns = list(set(detected_patterns))
        breakdown: Dict[str, int] = {}
        raw_score = 0

        # Calculate base score from unique detected patterns
        for pattern in unique_patterns:
            weight = PATTERN_WEIGHTS.get(pattern, 10)
            breakdown[pattern] = weight
            raw_score += weight

        # Cross-modal correlation boost: audio and screen evidence reinforce each other
        if cross_modal_match:
            correlation_bonus = 15
            breakdown["CROSS_MODAL_CORRELATION"] = correlation_bonus
            raw_score += correlation_bonus

        # Check for extraction patterns
        has_extraction = any(p in EXTRACTION_PATTERNS for p in unique_patterns)
        has_authority = CoercionPattern.AUTHORITY_IMPERSONATION.value in unique_patterns
        has_secrecy = CoercionPattern.SECRECY_ENFORCEMENT.value in unique_patterns

        # Emergency-Aware Context Adjustment
        # An urgent conversation without suspicious financial or credential extraction
        # should NOT automatically receive a high scam score.
        # However, emergency words must not suppress OTP theft or money transfers.
        is_legitimate_emergency = False
        if has_emergency_context:
            if not has_extraction and not (has_authority and has_secrecy):
                # Genuine emergency: suppress artificial urgency / threat score
                is_legitimate_emergency = True
                suppressed = breakdown.pop(CoercionPattern.ARTIFICIAL_URGENCY.value, 0)
                suppressed += breakdown.pop(CoercionPattern.THREATS_AND_INTIMIDATION.value, 0)
                raw_score = max(0, raw_score - suppressed)
                # Keep score firmly in LOW range (max 18 for legitimate emergency)
                raw_score = min(raw_score, 18)
                breakdown["EMERGENCY_CONTEXT_SAFEGUARD"] = -suppressed

        # Cap maximum score at 100
        final_score = min(100, max(0, raw_score))

        # Classify risk level
        if final_score >= 60:
            risk_level = RiskLevel.HIGH
        elif final_score >= 30:
            risk_level = RiskLevel.MEDIUM
        else:
            risk_level = RiskLevel.LOW

        # Generate explainable explanation
        explanation_parts = []
        if is_legitimate_emergency:
            explanation = (
                "Legitimate emergency context recognized (medical/safety distress). "
                "No credentials, OTP, secrecy or financial extraction detected; "
                "coercion alarms are suppressed to avoid false alarm."
            )
            recommendation = "Provide emergency assistance or contact emergency services (999/911/112)."
        else:
            if CoercionPattern.AUTHORITY_IMPERSONATION.value in unique_patterns:
                explanation_parts.append("caller impersonates an authority figure")
            if CoercionPattern.ARTIFICIAL_URGENCY.value in unique_patterns:
                explanation_parts.append("creates artificial urgency to prevent reflection")
            if CoercionPattern.SECRECY_ENFORCEMENT.value in unique_patterns:
                explanation_parts.append("enforces secrecy and isolation")
            if CoercionPattern.THREATS_AND_INTIMIDATION.value in unique_patterns:
                explanation_parts.append("uses threats, arrest claims or legal intimidation")
            if CoercionPattern.OTP_EXTRACTION.value in unique_patterns:
                explanation_parts.append("actively attempts to extract OTP or banking credentials")
            if CoercionPattern.FINANCIAL_EXTRACTION.value in unique_patterns:
                explanation_parts.append("demands immediate money transfer to an unverified destination")
            if cross_modal_match:
                explanation_parts.append("screen vision confirms simultaneous banking/payee activity")

            if explanation_parts:
                explanation = "Suspicious coercion pattern detected: " + ", ".join(explanation_parts) + "."
            else:
                explanation = "Normal conversational baseline. No social engineering patterns detected."

            # Determine safety recommendations
            if has_extraction or final_score >= 60:
                recommendation = (
                    "CRITICAL: Do NOT share OTPs, passwords, or initiate bank transfers. "
                    "Hang up immediately and independently contact your bank using the official number on your card."
                )
            elif final_score >= 30:
                recommendation = (
                    "ELEVATED CAUTION: Verify caller identity through independent public channels before taking any action. "
                    "Never keep financial calls secret."
                )
            else:
                recommendation = "No defensive action required. System is monitoring passively."

        return final_score, risk_level, breakdown, explanation, recommendation
