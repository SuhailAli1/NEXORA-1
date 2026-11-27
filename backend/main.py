"""
FastAPI Backend for Uploaded Call Recording Security & Gemini AI Analysis
"""
import os
import sys
import time
import uuid
import asyncio
from pathlib import Path
from typing import Dict, List, Optional
from pydantic import BaseModel, Field
from fastapi import FastAPI, Request, UploadFile, File, Form, HTTPException, status, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from dotenv import load_dotenv

# Ensure both backend dir and repo root are in python path for Render compatibility
_backend_dir = Path(__file__).resolve().parent
_repo_dir = _backend_dir.parent
for _p in [str(_repo_dir), str(_backend_dir)]:
    if _p not in sys.path:
        sys.path.insert(0, _p)

try:
    from backend.gemini_service import (
        analyze_recording_with_gemini,
        analyze_transcript_with_gemini,
        get_gemini_api_key,
        GEMINI_API_KEY,
        GEMINI_MODEL
    )
    from backend.database import (
        UPLOADS_DIR,
        create_recording_entry,
        update_recording_progress,
        save_recording_report,
        get_recording_by_id,
        get_all_recordings,
        get_security_statistics,
        delete_recording_entry
    )
except ImportError:
    from gemini_service import (
        analyze_recording_with_gemini,
        analyze_transcript_with_gemini,
        get_gemini_api_key,
        GEMINI_API_KEY,
        GEMINI_MODEL
    )
    from database import (
        UPLOADS_DIR,
        create_recording_entry,
        update_recording_progress,
        save_recording_report,
        get_recording_by_id,
        get_all_recordings,
        get_security_statistics,
        delete_recording_entry
    )

load_dotenv(_repo_dir / ".env", override=True)

MAX_UPLOAD_SIZE_MB = int(os.getenv("MAX_UPLOAD_SIZE_MB", 50))
MAX_UPLOAD_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024

SUPPORTED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac", ".webm", ".wma"}

app = FastAPI(
    title="Nexora Digital Protection — Gemini AI Analysis API",
    description="Uploaded call recording fraud detection, transcription and risk scoring powered by Gemini AI",
    version="3.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    has_gemini = bool(get_gemini_api_key())
    return {
        "status": "online",
        "service": "Nexora Digital Protection API",
        "version": "3.0.0",
        "health": "/api/health",
        "docs": "/docs",
        "gemini_active": has_gemini,
        "message": "Render deployment operational. Ready for frontend connection."
    }

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in list(self.active_connections):
            try:
                await connection.send_json(message)
            except Exception:
                self.disconnect(connection)

manager = ConnectionManager()


@app.get("/api/health")
async def health_check():
    has_gemini = bool(get_gemini_api_key())
    return {
        "status": "healthy",
        "service": "NullPoint AI Call Security",
        "mode": "Uploaded Call Recording Analysis",
        "gemini_model": GEMINI_MODEL,
        "gemini_configured": has_gemini,
        "max_upload_size_mb": MAX_UPLOAD_SIZE_MB,
        "supported_formats": list(SUPPORTED_EXTENSIONS),
        "timestamp": time.time()
    }


@app.get("/api/stats")
async def get_stats():
    """Returns actual security statistics calculated from stored recording records."""
    return get_security_statistics()


@app.get("/api/history")
async def get_history():
    """Returns list of all analyzed recordings and reports."""
    return get_all_recordings()


# ============================================================================
# LIVE CONVERSATION TRANSCRIPT ANALYSIS (DEMO)
# ============================================================================

class LiveAnalysisRequest(BaseModel):
    transcript: str = Field(..., description="Running live conversation transcript text")

# Simple in-memory per-IP rate limiter (max 15 requests per 60 seconds)
_RATE_LIMIT_WINDOW_SECONDS = 60
_MAX_REQUESTS_PER_WINDOW = 15
_ip_request_timestamps: Dict[str, List[float]] = {}

def check_ip_rate_limit(client_ip: str):
    now = time.time()
    timestamps = _ip_request_timestamps.get(client_ip, [])
    # Filter out timestamps outside the active window
    valid_timestamps = [t for t in timestamps if now - t < _RATE_LIMIT_WINDOW_SECONDS]
    
    if len(valid_timestamps) >= _MAX_REQUESTS_PER_WINDOW:
        _ip_request_timestamps[client_ip] = valid_timestamps
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded. Live analysis is limited to 15 requests per minute. Please wait."
        )
    
    valid_timestamps.append(now)
    _ip_request_timestamps[client_ip] = valid_timestamps


@app.post("/api/analyze-live")
async def analyze_live_transcript(request_data: LiveAnalysisRequest, request: Request):
    """
    FR4: Real-time live conversation risk assessment endpoint.
    Receives current running transcript text, evaluates risk against social
    engineering and coercion patterns with Gemini AI, and returns a verified forensic report.
    Privacy guarantee (FR7): Audio is not stored, live sessions are not written to incidents.db,
    and transcripts are not logged.
    """
    start_time = time.time()
    client_ip = request.client.host if request.client else "unknown"

    # Enforce server-side rate limit
    check_ip_rate_limit(client_ip)

    # Validate transcript input
    transcript = request_data.transcript
    if not transcript or not transcript.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Transcript text cannot be empty."
        )

    MAX_TRANSCRIPT_CHARS = 4000
    if len(transcript) > MAX_TRANSCRIPT_CHARS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Transcript exceeds maximum allowed length of {MAX_TRANSCRIPT_CHARS} characters (received {len(transcript)})."
        )

    try:
        report = await analyze_transcript_with_gemini(transcript)
        duration_ms = round((time.time() - start_time) * 1000, 1)
        # Log only status, duration, and IP — NEVER log full transcript text (FR7)
        print(f"[Live Analysis API] IP: {client_ip} | chars: {len(transcript)} | duration: {duration_ms}ms | score: {report.get('risk_score')} ({report.get('risk_level')})")
        return report
    except Exception as e:
        print(f"[Live Analysis API] Error processing live analysis: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to analyze live transcript. Please try again."
        )



@app.post("/api/recordings/upload")
async def upload_recording(file: UploadFile = File(...)):
    """
    Validates audio recording, saves to disk, extracts metadata,
    and returns recording object with preview URL.
    """
    filename = file.filename or "recording.wav"
    ext = os.path.splitext(filename)[1].lower()

    if ext not in SUPPORTED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported audio format '{ext}'. Supported formats: {', '.join(sorted(SUPPORTED_EXTENSIONS))}"
        )

    # Read audio bytes and validate size
    contents = await file.read()
    file_size = len(contents)
    if file_size == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if file_size > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=400,
            detail=f"File exceeds maximum allowed upload size of {MAX_UPLOAD_SIZE_MB}MB."
        )

    # Generate unique ID and secure storage path
    rec_id = f"REC-{uuid.uuid4().hex[:6].upper()}"
    saved_filename = f"{rec_id}_{filename}"
    file_path = os.path.join(UPLOADS_DIR, saved_filename)

    with open(file_path, "wb") as f:
        f.write(contents)

    # Calculate audio duration if mutagen is available
    duration_seconds = 45.0
    try:
        from mutagen import File as MutagenFile
        audio_info = MutagenFile(file_path)
        if audio_info and audio_info.info and hasattr(audio_info.info, "length"):
            duration_seconds = round(audio_info.info.length, 1)
    except Exception:
        pass

    mime_type = file.content_type or f"audio/{ext.replace('.', '')}"

    record = create_recording_entry(
        rec_id=rec_id,
        filename=saved_filename,
        original_name=filename,
        file_path=file_path,
        file_size=file_size,
        duration_seconds=duration_seconds,
        mime_type=mime_type
    )

    await manager.broadcast({
        "type": "RECORDING_UPLOADED",
        "recording_id": rec_id,
        "filename": filename
    })

    return {
        "status": "success",
        "recording": record,
        "audio_url": f"/api/recordings/{rec_id}/audio"
    }


@app.get("/api/recordings/{rec_id}/audio")
async def get_audio_stream(rec_id: str):
    """Streams audio file for in-browser playback."""
    record = get_recording_by_id(rec_id)
    if not record or not record.get("file_path") or not os.path.exists(record["file_path"]):
        raise HTTPException(status_code=404, detail="Recording audio file not found.")

    return FileResponse(
        path=record["file_path"],
        media_type=record["mime_type"] or "audio/mpeg",
        filename=record["original_name"]
    )


@app.post("/api/recordings/{rec_id}/analyze")
async def analyze_recording(rec_id: str):
    """
    Executes the 6-stage Gemini AI security analysis workflow:
    1. Uploading & Validating audio
    2. Generating transcript
    3. Detecting suspicious statements
    4. Evaluating fraud indicators
    5. Generating risk report
    6. Completed
    """
    record = get_recording_by_id(rec_id)
    if not record:
        raise HTTPException(status_code=404, detail="Recording not found.")

    file_path = record["file_path"]
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Audio file missing from server.")

    # Stage 1: Validating
    update_recording_progress(rec_id, "processing", "validating_audio")
    await manager.broadcast({"type": "PROCESSING_STAGE", "recording_id": rec_id, "stage": "validating_audio", "percent": 15})
    await asyncio.sleep(0.4)

    # Stage 2: Transcribing
    update_recording_progress(rec_id, "processing", "generating_transcript")
    await manager.broadcast({"type": "PROCESSING_STAGE", "recording_id": rec_id, "stage": "generating_transcript", "percent": 40})
    await asyncio.sleep(0.4)

    # Stage 3 & 4: Deep Security & Fraud Analysis with Gemini
    update_recording_progress(rec_id, "processing", "evaluating_fraud_indicators")
    await manager.broadcast({"type": "PROCESSING_STAGE", "recording_id": rec_id, "stage": "evaluating_fraud_indicators", "percent": 70})

    # Call Gemini service
    report = await analyze_recording_with_gemini(file_path, record["original_name"])

    # Stage 5: Finalizing Report
    update_recording_progress(rec_id, "processing", "generating_final_report")
    await manager.broadcast({"type": "PROCESSING_STAGE", "recording_id": rec_id, "stage": "generating_final_report", "percent": 90})
    await asyncio.sleep(0.3)

    # Save to SQLite database
    save_recording_report(rec_id, report)

    await manager.broadcast({
        "type": "ANALYSIS_COMPLETED",
        "recording_id": rec_id,
        "risk_score": report.get("risk_score"),
        "risk_level": report.get("risk_level")
    })

    return {
        "status": "completed",
        "recording_id": rec_id,
        "report": report
    }


@app.get("/api/recordings/{rec_id}/status")
async def get_recording_status(rec_id: str):
    record = get_recording_by_id(rec_id)
    if not record:
        raise HTTPException(status_code=404, detail="Recording not found.")
    return {
        "id": record["id"],
        "status": record["status"],
        "progress_stage": record["progress_stage"],
        "risk_score": record["risk_score"],
        "risk_level": record["risk_level"]
    }


@app.get("/api/recordings/{rec_id}/report")
async def get_recording_report(rec_id: str):
    record = get_recording_by_id(rec_id)
    if not record:
        raise HTTPException(status_code=404, detail="Recording not found.")
    if not record.get("report"):
        raise HTTPException(status_code=400, detail="Recording has not been analyzed yet.")
    return {
        "recording": {
            "id": record["id"],
            "filename": record["filename"],
            "original_name": record["original_name"],
            "file_size": record["file_size"],
            "duration_seconds": record["duration_seconds"],
            "mime_type": record["mime_type"],
            "created_at": record["created_at"],
            "audio_url": f"/api/recordings/{record['id']}/audio"
        },
        "report": record["report"]
    }


@app.delete("/api/recordings/{rec_id}")
async def delete_recording(rec_id: str):
    deleted = delete_recording_entry(rec_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Recording not found.")
    await manager.broadcast({"type": "RECORDING_DELETED", "recording_id": rec_id})
    return {"status": "deleted", "id": rec_id}


@app.websocket("/ws/live")
async def websocket_live_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        await websocket.send_json({
            "type": "CONNECTED",
            "message": "Connected to NullPoint Call Security Engine."
        })
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)


@app.websocket("/ws/transcribe")
async def websocket_transcribe_proxy(websocket: WebSocket, language: str = "en"):
    """
    Secure WebSocket proxy for real-time speech transcription.
    Keeps DEEPGRAM_API_KEY strictly on the backend (.env) so no API keys are exposed to the browser.
    """
    await websocket.accept()
    load_dotenv(_repo_dir / ".env", override=True)
    deepgram_key = os.getenv("DEEPGRAM_API_KEY", "").strip()
    if not deepgram_key:
        await websocket.close(code=1008, reason="Transcription API key not configured on server.")
        return

    import websockets
    from urllib.parse import urlencode

    params = urlencode({
        "model": "nova-3",
        "language": (language or "en").split("-")[0],
        "encoding": "linear16",
        "sample_rate": "16000",
        "channels": "1",
        "smart_format": "true",
        "interim_results": "true",
        "endpointing": "400",
        "utterance_end_ms": "1200",
        "punctuate": "true",
    })
    dg_url = f"wss://api.deepgram.com/v1/listen?{params}"
    headers = {"Authorization": f"Token {deepgram_key}"}

    try:
        # Support both websockets>=14 (additional_headers) and websockets 10-13 (extra_headers)
        try:
            dg_cm = websockets.connect(dg_url, additional_headers=headers)
        except TypeError:
            dg_cm = websockets.connect(dg_url, extra_headers=headers)

        async with dg_cm as dg_ws:
            async def client_to_dg():
                try:
                    while True:
                        msg = await websocket.receive()
                        if msg.get("type") == "websocket.disconnect":
                            break
                        if msg.get("bytes") is not None:
                            await dg_ws.send(msg["bytes"])
                        elif msg.get("text") is not None:
                            await dg_ws.send(msg["text"])
                except WebSocketDisconnect:
                    pass
                except Exception:
                    pass

            async def dg_to_client():
                try:
                    async for message in dg_ws:
                        if isinstance(message, bytes):
                            await websocket.send_bytes(message)
                        else:
                            await websocket.send_text(message)
                except Exception:
                    pass

            await asyncio.gather(client_to_dg(), dg_to_client(), return_exceptions=True)
    except Exception as e:
        print(f"[Transcribe Proxy] Deepgram connection error: {e}")
        try:
            await websocket.close(code=1011, reason="Transcription upstream error")
        except Exception:
            pass


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    host = os.environ.get("HOST", "0.0.0.0")
    print(f"[Nexora Backend] Starting server on {host}:{port}...")
    uvicorn.run("backend.main:app", host=host, port=port, reload=False)

