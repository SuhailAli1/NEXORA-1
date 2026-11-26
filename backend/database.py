"""
SQLite Database Layer for Uploaded Call Recordings & Security Reports
Stores uploaded audio metadata, Gemini AI analysis reports, and real security metrics.
"""
import sqlite3
import json
import os
from typing import List, Dict, Any, Optional

DB_PATH = os.path.join(os.path.dirname(__file__), "incidents.db")
UPLOADS_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOADS_DIR, exist_ok=True)

SEED_RECORDINGS = [
    {
        "id": "REC-7041",
        "filename": "fake_police_investigator_call.wav",
        "original_name": "Inbound_Police_Fraud_Unit_Investigation.wav",
        "file_size": 2480000,
        "duration_seconds": 68.0,
        "mime_type": "audio/wav",
        "status": "analyzed",
        "progress_stage": "completed",
        "risk_score": 86,
        "risk_level": "Critical Risk",
        "summary": "Caller impersonated 'Inspector James Hale' from a fictitious police fraud division, cited an urgent arrest warrant, enforced secrecy, and demanded a £4,850 transfer to an evidence holding account.",
        "created_at": "2026-11-24 10:14:22",
        "report": {
            "risk_score": 86,
            "risk_level": "Critical Risk",
            "confidence": 0.96,
            "summary": "Caller impersonated 'Inspector James Hale' from a fictitious police fraud division, cited an urgent arrest warrant, enforced secrecy, and demanded a £4,850 transfer to an evidence holding account.",
            "detected_language": "English (UK)",
            "fraud_indicators": [
                {
                    "category": "Authority Impersonation",
                    "severity": "Critical",
                    "detail": "Caller claimed law enforcement authority to intimidate victim.",
                    "evidence_quote": "This is Inspector James Hale from the fraud investigation unit.",
                    "timestamp": "00:04"
                },
                {
                    "category": "Artificial Urgency",
                    "severity": "High",
                    "detail": "Threatened immediate warrant execution if call is terminated.",
                    "evidence_quote": "There is a warrant linked to your name and two accounts. This is extremely urgent.",
                    "timestamp": "00:12"
                },
                {
                    "category": "Secrecy Enforcement",
                    "severity": "Critical",
                    "detail": "Explicit command not to consult bank or family members.",
                    "evidence_quote": "No. This is confidential. You cannot discuss the investigation with anyone until it closes.",
                    "timestamp": "00:28"
                },
                {
                    "category": "Financial Redirection",
                    "severity": "Critical",
                    "detail": "Directed £4,850 transfer to an unverified private bank account.",
                    "evidence_quote": "Transfer £4,850 to the evidence holding account I'm reading out now.",
                    "timestamp": "00:45"
                }
            ],
            "suspicious_statements": [
                {
                    "speaker": "Caller",
                    "text": "This is Inspector James Hale from the fraud investigation unit. Stay on the line and don't speak to anyone else.",
                    "reason": "False authority claim coupled with victim isolation command.",
                    "timestamp": "00:04",
                    "risk_weight": 25
                },
                {
                    "speaker": "Caller",
                    "text": "No. This is confidential. You cannot discuss the investigation with anyone until it closes.",
                    "reason": "Direct secrecy enforcement designed to prevent independent verification.",
                    "timestamp": "00:28",
                    "risk_weight": 20
                },
                {
                    "speaker": "Caller",
                    "text": "Your funds are not safe. Transfer £4,850 to the evidence holding account I'm reading out now.",
                    "reason": "Classic 'Safe Account' financial diversion scam.",
                    "timestamp": "00:45",
                    "risk_weight": 30
                }
            ],
            "manipulation_tactics": [
                "Law Enforcement Impersonation",
                "Arrest Warrant Intimidation",
                "Mandatory Secrecy & Isolation",
                "Safe Account Redirection"
            ],
            "transcript": [
                {"speaker": "Caller", "text": "This is Inspector James Hale from the fraud investigation unit. Stay on the line and don't speak to anyone else.", "timestamp": "00:04", "is_suspicious": True, "flags": ["Authority Impersonation", "Isolation"]},
                {"speaker": "Caller", "text": "There is a warrant linked to your name and two accounts. This is extremely urgent — do not hang up.", "timestamp": "00:12", "is_suspicious": True, "flags": ["Artificial Urgency", "Legal Threat"]},
                {"speaker": "Recipient", "text": "Should I call my bank to check this?", "timestamp": "00:22", "is_suspicious": False, "flags": []},
                {"speaker": "Caller", "text": "No. This is confidential. You cannot discuss the investigation with anyone until it closes.", "timestamp": "00:28", "is_suspicious": True, "flags": ["Secrecy Enforcement"]},
                {"speaker": "Caller", "text": "Your funds are not safe. Transfer £4,850 to the evidence holding account I'm reading out now.", "timestamp": "00:45", "is_suspicious": True, "flags": ["Financial Redirection", "Unverified Payee"]},
                {"speaker": "Recipient", "text": "I need to speak with my family first before transferring any money.", "timestamp": "00:54", "is_suspicious": False, "flags": []},
                {"speaker": "Caller", "text": "If you speak with anyone or disconnect, officers will be dispatched to arrest you.", "timestamp": "01:02", "is_suspicious": True, "flags": ["Intimidation", "Direct Threat"]}
            ],
            "recommended_actions": [
                "CRITICAL: Do NOT transfer funds or provide banking details.",
                "Terminate the call immediately. Police forces NEVER demand bank transfers.",
                "Dial 101 or visit your local police station to report the impersonation."
            ]
        }
    },
    {
        "id": "REC-7038",
        "filename": "bank_otp_intercept_attempt.mp3",
        "original_name": "Bank_Security_Alert_OTP_Harvest.mp3",
        "file_size": 1820000,
        "duration_seconds": 45.0,
        "mime_type": "audio/mp3",
        "status": "analyzed",
        "progress_stage": "completed",
        "risk_score": 92,
        "risk_level": "Critical Risk",
        "summary": "Caller simulated bank fraud support claiming an unauthorized transaction of £1,200 on the recipient's card, then applied frantic 30-second countdown pressure to harvest a dynamic 2FA SMS code.",
        "created_at": "2026-11-23 16:48:10",
        "report": {
            "risk_score": 92,
            "risk_level": "Critical Risk",
            "confidence": 0.98,
            "summary": "Caller simulated bank fraud support claiming an unauthorized transaction of £1,200 on the recipient's card, then applied frantic 30-second countdown pressure to harvest a dynamic 2FA SMS code.",
            "detected_language": "English (US)",
            "fraud_indicators": [
                {
                    "category": "Credential Extraction",
                    "severity": "Critical",
                    "detail": "Direct attempt to solicit one-time login passcode over telephone.",
                    "evidence_quote": "Read that six-digit code back to me now so I can cancel the charge.",
                    "timestamp": "00:20"
                },
                {
                    "category": "Artificial Urgency",
                    "severity": "High",
                    "detail": "Imposed 30-second window to rush victim into compliance.",
                    "evidence_quote": "The window is only thirty seconds.",
                    "timestamp": "00:15"
                }
            ],
            "suspicious_statements": [
                {
                    "speaker": "Caller",
                    "text": "Read that six-digit code back to me now so I can cancel the charge.",
                    "reason": "Banks never ask customers to disclose verification passcodes.",
                    "timestamp": "00:20",
                    "risk_weight": 30
                }
            ],
            "manipulation_tactics": [
                "Fraud Notification Pretext",
                "30-Second Urgency Countdown",
                "Secondary Authentication Harvesting"
            ],
            "transcript": [
                {"speaker": "Caller", "text": "NullPoint Security Alert: We detected an unauthorized £1,200 charge on your debit card.", "timestamp": "00:04", "is_suspicious": True, "flags": ["Robocall Hook", "Fake Loss"]},
                {"speaker": "Caller", "text": "I am sending a confirmation code to your handset. Read it back within thirty seconds.", "timestamp": "00:15", "is_suspicious": True, "flags": ["OTP Request", "Urgency"]},
                {"speaker": "Recipient", "text": "My phone message says 'Do not share this code with anyone, including bank staff'...", "timestamp": "00:26", "is_suspicious": False, "flags": []},
                {"speaker": "Caller", "text": "That's standard automated wording. I am the authorized fraud agent. Read it to me now or the charge will finalize.", "timestamp": "00:35", "is_suspicious": True, "flags": ["Contradictory Instruction", "High Pressure"]}
            ],
            "recommended_actions": [
                "NEVER read out or type SMS passcodes for any caller.",
                "Hang up and freeze your debit card using your official mobile banking app.",
                "Call the verified fraud number printed on the back of your physical bank card."
            ]
        }
    },
    {
        "id": "REC-7029",
        "filename": "family_road_accident_emergency.m4a",
        "original_name": "Voicemail_Accident_M4_Junction8.m4a",
        "file_size": 1450000,
        "duration_seconds": 38.0,
        "mime_type": "audio/m4a",
        "status": "analyzed",
        "progress_stage": "completed",
        "risk_score": 14,
        "risk_level": "Safe",
        "summary": "Legitimate family distress situation following a road traffic accident. While distress keywords were present, the caller explicitly refused money and asked for physical transport to hospital. Zero coercion or credential extraction.",
        "created_at": "2026-11-23 09:20:05",
        "report": {
            "risk_score": 14,
            "risk_level": "Safe",
            "confidence": 0.95,
            "summary": "Legitimate family distress situation following a road traffic accident. While distress keywords were present, the caller explicitly refused money and asked for physical transport to hospital. Zero coercion or credential extraction.",
            "detected_language": "English",
            "fraud_indicators": [],
            "suspicious_statements": [],
            "manipulation_tactics": ["Legitimate Medical Emergency Safeguard Active"],
            "transcript": [
                {"speaker": "Caller", "text": "Dad, I had a collision on the slip road. I'm okay but the car is damaged.", "timestamp": "00:04", "is_suspicious": False, "flags": ["Distress"]},
                {"speaker": "Recipient", "text": "Are you hurt? Do you need an ambulance?", "timestamp": "00:12", "is_suspicious": False, "flags": []},
                {"speaker": "Caller", "text": "Paramedics are already checking me over. Can you come pick me up from the Royal Infirmary? Don't send any money, just call me back.", "timestamp": "00:20", "is_suspicious": False, "flags": ["Refuses Money", "Known Contact"]}
            ],
            "recommended_actions": [
                "Legitimate emergency context verified: No cybersecurity or scam action required.",
                "Coordinate safe medical transportation."
            ]
        }
    }
]

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS recordings (
            id TEXT PRIMARY KEY,
            filename TEXT,
            original_name TEXT,
            file_path TEXT,
            file_size INTEGER,
            duration_seconds REAL,
            mime_type TEXT,
            status TEXT,
            progress_stage TEXT,
            risk_score INTEGER,
            risk_level TEXT,
            summary TEXT,
            report_json TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()

    # Seed initial benchmark records if table is empty
    cursor.execute("SELECT COUNT(*) FROM recordings")
    count = cursor.fetchone()[0]
    if count == 0:
        for rec in SEED_RECORDINGS:
            cursor.execute("""
                INSERT INTO recordings (
                    id, filename, original_name, file_path, file_size,
                    duration_seconds, mime_type, status, progress_stage,
                    risk_score, risk_level, summary, report_json, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                rec["id"],
                rec["filename"],
                rec["original_name"],
                os.path.join(UPLOADS_DIR, rec["filename"]),
                rec["file_size"],
                rec["duration_seconds"],
                rec["mime_type"],
                rec["status"],
                rec["progress_stage"],
                rec["risk_score"],
                rec["risk_level"],
                rec["summary"],
                json.dumps(rec["report"]),
                rec["created_at"]
            ))
        conn.commit()
    conn.close()

def create_recording_entry(
    rec_id: str,
    filename: str,
    original_name: str,
    file_path: str,
    file_size: int,
    duration_seconds: float,
    mime_type: str
) -> Dict[str, Any]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO recordings (
            id, filename, original_name, file_path, file_size,
            duration_seconds, mime_type, status, progress_stage,
            risk_score, risk_level, summary, report_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        rec_id,
        filename,
        original_name,
        file_path,
        file_size,
        duration_seconds,
        mime_type,
        "uploaded",
        "ready",
        None,
        None,
        None,
        None
    ))
    conn.commit()
    conn.close()
    return get_recording_by_id(rec_id)

def update_recording_progress(rec_id: str, status: str, progress_stage: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE recordings
        SET status = ?, progress_stage = ?
        WHERE id = ?
    """, (status, progress_stage, rec_id))
    conn.commit()
    conn.close()

def save_recording_report(rec_id: str, report: Dict[str, Any]):
    conn = get_connection()
    cursor = conn.cursor()
    risk_score = report.get("risk_score", 0)
    risk_level = report.get("risk_level", "Safe")
    summary = report.get("summary", "")

    cursor.execute("""
        UPDATE recordings
        SET status = 'analyzed',
            progress_stage = 'completed',
            risk_score = ?,
            risk_level = ?,
            summary = ?,
            report_json = ?
        WHERE id = ?
    """, (risk_score, risk_level, summary, json.dumps(report), rec_id))
    conn.commit()
    conn.close()

def get_recording_by_id(rec_id: str) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM recordings WHERE id = ?", (rec_id,))
    r = cursor.fetchone()
    conn.close()
    if not r:
        return None
    
    report_data = None
    if r["report_json"]:
        try:
            report_data = json.loads(r["report_json"])
        except Exception:
            pass

    return {
        "id": r["id"],
        "filename": r["filename"],
        "original_name": r["original_name"],
        "file_path": r["file_path"],
        "file_size": r["file_size"],
        "duration_seconds": r["duration_seconds"],
        "mime_type": r["mime_type"],
        "status": r["status"],
        "progress_stage": r["progress_stage"],
        "risk_score": r["risk_score"],
        "risk_level": r["risk_level"],
        "summary": r["summary"],
        "created_at": r["created_at"],
        "report": report_data
    }

def get_all_recordings() -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM recordings ORDER BY created_at DESC")
    rows = cursor.fetchall()
    results = []
    for r in rows:
        report_data = None
        if r["report_json"]:
            try:
                report_data = json.loads(r["report_json"])
            except Exception:
                pass

        results.append({
            "id": r["id"],
            "filename": r["filename"],
            "original_name": r["original_name"],
            "file_size": r["file_size"],
            "duration_seconds": r["duration_seconds"],
            "mime_type": r["mime_type"],
            "status": r["status"],
            "progress_stage": r["progress_stage"],
            "risk_score": r["risk_score"],
            "risk_level": r["risk_level"],
            "summary": r["summary"],
            "created_at": r["created_at"],
            "has_report": bool(report_data)
        })
    conn.close()
    return results

def get_security_statistics() -> Dict[str, Any]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM recordings WHERE status = 'analyzed'")
    analyzed_rows = cursor.fetchall()
    conn.close()

    total = len(analyzed_rows)
    safe = 0
    low = 0
    medium = 0
    high = 0
    critical = 0
    scores = []

    for r in analyzed_rows:
        sc = r["risk_score"] or 0
        scores.append(sc)
        if sc >= 80:
            critical += 1
        elif sc >= 60:
            high += 1
        elif sc >= 40:
            medium += 1
        elif sc >= 20:
            low += 1
        else:
            safe += 1

    avg_score = round(sum(scores) / max(1, len(scores)), 1) if scores else 0
    suspicious_total = medium + high + critical
    high_critical_total = high + critical

    return {
        "total_analyzed": total,
        "safe_recordings": safe,
        "low_risk_recordings": low,
        "medium_risk_recordings": medium,
        "high_risk_recordings": high,
        "critical_risk_recordings": critical,
        "suspicious_recordings": suspicious_total,
        "high_risk_recordings_total": high_critical_total,
        "average_risk_score": avg_score
    }

def delete_recording_entry(rec_id: str) -> bool:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT file_path FROM recordings WHERE id = ?", (rec_id,))
    row = cursor.fetchone()
    if row and row["file_path"] and os.path.exists(row["file_path"]):
        try:
            os.remove(row["file_path"])
        except Exception:
            pass

    cursor.execute("DELETE FROM recordings WHERE id = ?", (rec_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted

init_db()
