"""
Test Suite for Dual Audio Recording Upload and Playback Pipeline
"""
import io
import sys
from pathlib import Path

repo_root = Path(__file__).resolve().parent
backend_dir = repo_root / "backend"
sys.path.insert(0, str(repo_root))
sys.path.insert(0, str(backend_dir))

from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

def test_webm_format_supported():
    print("Testing GET /api/health for .webm format support...")
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert ".webm" in data["supported_formats"], "'.webm' must be in supported_formats!"
    print(f"  PASS: .webm is in supported formats: {data['supported_formats']}")

def test_dual_audio_webm_upload():
    print("\nTesting POST /api/recordings/upload with .webm audio recording...")
    # Synthetic webm header bytes (EBML header)
    mock_webm_bytes = b"\x1a\x45\xdf\xa3\x9f\x42\x86\x81\x01\x42\xf7\x81\x01\x42\xf2\x81\x04\x42\xf3\x81\x08\x42\x82\x84\x77\x65\x62\x6d\x42\x87\x81\x02\x42\x85\x81\x02" + b"\x00" * 512

    files = {
        "file": ("dual_audio_recording_test.webm", io.BytesIO(mock_webm_bytes), "audio/webm")
    }

    res = client.post("/api/recordings/upload", files=files)
    assert res.status_code == 200, f"Expected 200, got {res.status_code}: {res.text}"
    data = res.json()
    assert data["status"] == "success"
    assert "recording" in data
    rec = data["recording"]
    rec_id = rec["id"]
    print(f"  PASS: Successfully uploaded dual audio recording! ID={rec_id}, filename={rec['filename']}")
    assert rec["original_name"] == "dual_audio_recording_test.webm"

    # Test audio playback route
    print(f"\nTesting GET /api/recordings/{rec_id}/audio...")
    audio_res = client.get(f"/api/recordings/{rec_id}/audio")
    assert audio_res.status_code == 200
    assert len(audio_res.content) == len(mock_webm_bytes)
    print(f"  PASS: Audio stream served correctly ({len(audio_res.content)} bytes).")

    # Test recording status route
    status_res = client.get(f"/api/recordings/{rec_id}/status")
    assert status_res.status_code == 200
    assert status_res.json()["status"] == "uploaded"
    print("  PASS: Recording status is 'uploaded'.")

    # Clean up test recording
    del_res = client.delete(f"/api/recordings/{rec_id}")
    assert del_res.status_code == 200
    print("  PASS: Cleaned up test recording.")

if __name__ == "__main__":
    test_webm_format_supported()
    test_dual_audio_webm_upload()
    print("\nALL DUAL AUDIO TESTS PASSED SUCCESSFULLY!")
