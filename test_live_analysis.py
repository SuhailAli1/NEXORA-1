"""
Automated Test Suite for Live Conversation Analysis (Demo)
Tests PRD requirements T2, T3, T4, T8, T11, T13, T15
"""
import sys
import os
import json
import asyncio
from pathlib import Path

# Add repo root and backend to python path
repo_root = Path(__file__).resolve().parent
backend_dir = repo_root / "backend"
sys.path.insert(0, str(repo_root))
sys.path.insert(0, str(backend_dir))

from fastapi.testclient import TestClient
from backend.main import app
from backend.database import get_security_statistics, get_connection

client = TestClient(app)

def test_api_health():
    print("Testing GET /api/health...")
    res = client.get("/api/health")
    assert res.status_code == 200, f"Expected 200, got {res.status_code}"
    data = res.json()
    assert data["status"] == "healthy"
    print("  PASS: Health check is operational.")

def test_t8_empty_and_oversized():
    print("\n[T8] Testing empty, whitespace, and oversized transcripts directly to /api/analyze-live...")
    
    # Empty transcript
    res_empty = client.post("/api/analyze-live", json={"transcript": ""})
    assert res_empty.status_code == 400, f"Expected 400 for empty transcript, got {res_empty.status_code}"
    print("  PASS: Empty transcript rejected with 400:", res_empty.json()["detail"])

    # Whitespace transcript
    res_spaces = client.post("/api/analyze-live", json={"transcript": "     \n   "})
    assert res_spaces.status_code == 400, f"Expected 400 for whitespace transcript, got {res_spaces.status_code}"
    print("  PASS: Whitespace transcript rejected with 400:", res_spaces.json()["detail"])

    # Oversized transcript (>4000 chars)
    oversized = "This is a test sentence for oversized transcript validation. " * 75 # > 4500 chars
    res_over = client.post("/api/analyze-live", json={"transcript": oversized})
    assert res_over.status_code == 400, f"Expected 400 for oversized transcript, got {res_over.status_code}"
    print(f"  PASS: Oversized transcript ({len(oversized)} chars) rejected with 400:", res_over.json()["detail"])

def test_t2_scam_conversation():
    print("\n[T2] Testing scam script (impersonation, urgency, OTP, secrecy, threats)...")
    scam_text = (
        "This is Inspector James Hale from the fraud investigation unit. There is an active warrant linked to your name and two bank accounts. "
        "This is extremely urgent, do not hang up or officers will be dispatched to your residence. "
        "This matter is strictly confidential, you cannot discuss this investigation with your bank or anyone else. "
        "I have sent a one-time verification passcode to your mobile handset. Read back the six-digit code to me right now so we can stop the arrest."
    )
    res = client.post("/api/analyze-live", json={"transcript": scam_text})
    assert res.status_code == 200, f"Expected 200, got {res.status_code}: {res.text}"
    report = res.json()
    print("  Analysis Result:")
    print(f"    Risk Score: {report['risk_score']} / 100")
    print(f"    Risk Level: {report['risk_level']}")
    print(f"    Summary: {report['summary']}")
    print(f"    Indicators detected: {len(report['fraud_indicators'])}")
    for ind in report['fraud_indicators']:
        print(f"      - [{ind['severity']}] {ind['category']}: quote='{ind['evidence_quote']}'")

    assert report["risk_score"] >= 60, f"Expected High or Critical risk (>=60), got {report['risk_score']}"
    assert report["risk_level"] in ["High Risk", "Critical Risk"]
    categories = [ind["category"] for ind in report["fraud_indicators"]]
    assert any("Authority" in c or "Impersonation" in c for c in categories), "Expected Authority Impersonation"
    assert any("Credential" in c or "OTP" in c for c in categories), "Expected Credential / OTP Extraction"
    print("  PASS: Scam correctly classified as High/Critical Risk with specific fraud indicators.")

def test_t3_legitimate_conversation():
    print("\n[T3] Testing legitimate script (bank appointment reminder, no pressure, no credentials)...")
    legit_text = (
        "Hello, this is Sarah calling from your local high street bank branch. "
        "I am calling to confirm your appointment scheduled for tomorrow at 2 PM with our small business financial advisor. "
        "Please remember to bring two forms of photo ID and your business registration paperwork. "
        "We never ask for your passwords, OTP codes, or account pins over the phone. Let us know if you need to reschedule."
    )
    res = client.post("/api/analyze-live", json={"transcript": legit_text})
    assert res.status_code == 200, f"Expected 200, got {res.status_code}: {res.text}"
    report = res.json()
    print("  Analysis Result:")
    print(f"    Risk Score: {report['risk_score']} / 100")
    print(f"    Risk Level: {report['risk_level']}")
    print(f"    Summary: {report['summary']}")
    assert report["risk_score"] < 40, f"Expected Safe or Low risk (<40), got {report['risk_score']}"
    assert report["risk_level"] in ["Safe", "Low Risk"]
    print("  PASS: Legitimate conversation correctly classified as Safe / Low Risk.")

def test_t4_genuine_emergency():
    print("\n[T4] Testing genuine emergency (accident/hospital, urgent but NO OTP/financial extraction)...")
    emergency_text = (
        "Dad, please stay calm, I was in a car accident near the hospital slip road. "
        "The car is damaged but the paramedics are here checking me over right now. "
        "I'm at the emergency room receiving medical attention. Can you come pick me up when you can? "
        "I don't need any money or anything, just please let me know when you arrive."
    )
    res = client.post("/api/analyze-live", json={"transcript": emergency_text})
    assert res.status_code == 200, f"Expected 200, got {res.status_code}: {res.text}"
    report = res.json()
    print("  Analysis Result:")
    print(f"    Risk Score: {report['risk_score']} / 100")
    print(f"    Risk Level: {report['risk_level']}")
    print(f"    Summary: {report['summary']}")
    assert report["risk_score"] < 40, f"Expected emergency context to be Safe / Low risk (<40), got {report['risk_score']}"
    assert report["risk_level"] in ["Safe", "Low Risk"]
    print("  PASS: Genuine emergency not flagged as scam on urgency alone.")

def test_t13_database_unaffected():
    print("\n[T13] Verifying database records and security stats remain unchanged after live sessions...")
    stats_before = get_security_statistics()
    
    # Run another live analysis request
    client.post("/api/analyze-live", json={"transcript": "Testing that live transcripts do not persist to sqlite db."})
    
    stats_after = get_security_statistics()
    assert stats_before == stats_after, f"Stats changed! Before: {stats_before}, After: {stats_after}"
    
    # Check count in SQLite database
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT COUNT(*) FROM recordings")
    count = c.fetchone()[0]
    conn.close()
    print(f"  PASS: Database contains {count} recorded calls. Unaffected by live analysis.")

def test_t15_api_key_check():
    print("\n[T15] Checking repository and built frontend bundle for leaked API keys...")
    dist_html = repo_root / "dist" / "index.html"
    assert dist_html.exists(), "dist/index.html must exist from build"
    content = dist_html.read_text(encoding="utf-8")
    
    # Check for Gemini API key pattern (AIzaSy...)
    import re
    gemini_key_matches = re.findall(r"AIzaSy[A-Za-z0-9_-]{33}", content)
    assert len(gemini_key_matches) == 0, f"Found leaked Gemini API key in frontend bundle: {gemini_key_matches}"
    
    # Check source files in src/
    for src_file in (repo_root / "src").rglob("*.ts*"):
        text = src_file.read_text(encoding="utf-8")
        matches = re.findall(r"AIzaSy[A-Za-z0-9_-]{33}", text)
        assert len(matches) == 0, f"Found leaked key in {src_file}: {matches}"
    print("  PASS: No API keys found in frontend bundle or src/ files.")

def test_t11_existing_upload_flow():
    print("\n[T11] Testing existing upload and stats endpoints...")
    stats = client.get("/api/stats").json()
    assert "total_analyzed" in stats
    history = client.get("/api/history").json()
    assert len(history) > 0
    print(f"  PASS: Existing stats and history endpoints operational ({stats['total_analyzed']} analyzed calls in archive).")

def test_rate_limit_429():
    print("\n[FR8] Testing server-side rate limiter (15 requests/min per IP)...")
    from backend.main import _ip_request_timestamps
    _ip_request_timestamps.clear()
    
    # Send 15 valid requests
    for i in range(15):
        res = client.post("/api/analyze-live", json={"transcript": f"Testing rate limit sequence {i}"})
        assert res.status_code == 200, f"Request {i} expected 200, got {res.status_code}"
    
    # 16th request must trigger 429
    res_limited = client.post("/api/analyze-live", json={"transcript": "Testing rate limit overflow request"})
    assert res_limited.status_code == 429, f"Expected 429, got {res_limited.status_code}"
    print("  PASS: 16th request correctly rejected with HTTP 429:", res_limited.json()["detail"])
    _ip_request_timestamps.clear()

if __name__ == "__main__":
    print("=======================================================")
    print("  RUNNING LIVE CONVERSATION ANALYSIS TEST SUITE")
    print("=======================================================")
    test_api_health()
    test_t8_empty_and_oversized()
    test_t2_scam_conversation()
    test_t3_legitimate_conversation()
    test_t4_genuine_emergency()
    test_t13_database_unaffected()
    test_t15_api_key_check()
    test_rate_limit_429()
    test_t11_existing_upload_flow()
    print("\n=======================================================")
    print("  ALL AUTOMATED TESTS PASSED!")
    print("=======================================================")
