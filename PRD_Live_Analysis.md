# PRD: Live Conversation Analysis (Demo) for Live Coercion & Vishing Shield

Audience: Antigravity AI (coding agent). Owner: Suhail (implementation), Sulaiman (project lead).
Deadline: working end to end on the deployed site by Friday 27 Nov evening. Event: 28 Nov.

---

## 0. RULES FOR THE AGENT (READ FIRST)

Earlier, you were asked only to inspect and you made changes directly. This time, follow this order strictly:

1. **PHASE 1 - INSPECT ONLY. Do not edit any file.** Read the code and report findings (see section 4).
2. **STOP and wait for the user to approve** your implementation plan.
3. **PHASE 2 - IMPLEMENT** only what is in this PRD.
4. **PHASE 3 - TEST** and report exactly what passed and failed. Do not claim something works unless you ran it.

Hard constraints:
- Do NOT modify, rename, or remove the existing Upload Call Recording flow.
- Do NOT modify the three existing scripted demo scenarios.
- Do NOT change the dashboard logic or the existing database schema.
- Do NOT rebuild the website or change the framework.
- Do NOT put the Gemini API key in frontend code, logs, or any public file. Never print `.env` contents.
- Do NOT add features not listed here.
- If a requirement is impossible or risky, say so instead of silently working around it.

---

## 1. BACKGROUND

The project is an AI tool that detects voice-phishing (vishing) and coercion patterns: authority impersonation, artificial urgency, threats, secrecy demands, OTP/password requests, payment requests, attempts to block independent verification, emotional manipulation, and contradictions.

Current state:
- Three scripted demo scenarios (hardcoded, concept only).
- Upload Call Recording: audio is uploaded, transcribed, analysed by Gemini, and a risk result is shown. A dashboard shows counts of Safe / Suspicious / Critical audited calls.
- Backend is Python (files: `main.py`, `ai_engine.py`, `scoring_engine.py`, `morals.py`, `database.py`, `incidents.db`). The exact framework must be confirmed by inspection.

## 2. PROBLEM AND GOAL

The product only analyses finished recordings. We want a demo where the analysis updates **while a conversation is happening**, so judges can see the risk rise as a scam develops.

Goal: a new, separate page "Live Conversation Analysis (Demo)" that listens through the browser microphone, shows a running transcript, and refreshes the risk assessment every 10-15 seconds by reusing the existing Gemini analysis.

## 3. HONESTY / SCOPE

This is NOT real phone-call monitoring. Phone apps cannot access call audio from a web page. This is a browser-based live conversation analysis demo (laptop mic, or a recording played aloud). All UI text must reflect this. Never use the words "call monitoring" or "real-time call protection" for this feature.

Out of scope: Android/iOS app, call interception, on-screen analysis, multilingual support, user accounts, audio storage.

---

## 4. PHASE 1: INSPECTION REPORT (NO EDITS)

Report back with:
1. Frontend framework and how pages/routes and the nav are defined (`src/`).
2. Backend framework and the list of existing routes with their request/response shapes.
3. Which endpoint performs analysis of **transcript text**. Does one exist separately from the audio upload endpoint? Show the function that calls Gemini and the JSON it returns.
4. How the Gemini response is validated today.
5. How `scoring_engine.py` and `morals.py` are used in the analysis path.
6. What `database.py` stores for each analysed call (audio? full transcript? only results?).
7. How the frontend reaches the backend (base URL, env variable, CORS settings) locally and when deployed (Vercel frontend).
8. The model name and rate-limit-related settings in use.
9. Anything that looks broken, hardcoded, or fake in the upload/analysis path.

Then propose a short implementation plan listing exactly which files you will create or edit. **Wait for approval.**

---

## 5. FUNCTIONAL REQUIREMENTS

### FR1. New page and navigation
- New route/page titled "Live Conversation Analysis (Demo)".
- Add a nav link to it. Do not alter other pages.
- Visible notice at the top: "Demo: analyses speech from your microphone in the browser. This is not phone-call monitoring. Audio is not stored."

### FR2. Microphone speech-to-text
- Use the browser `SpeechRecognition` / `webkitSpeechRecognition` API (Chrome).
- Settings: `continuous = true`, `interimResults = true`, `lang = "en-IN"`.
- Start and Stop buttons. A clear "Listening" indicator while active.
- Show the running transcript; interim text visually distinct (lighter) from finalised text.
- Chrome ends recognition after silence or time: in `onend`, restart automatically while the session is still active.
- If the API is unsupported: show "Live analysis needs Google Chrome" and disable Start.
- If mic permission is denied: show a clear message explaining how to allow it.
- Include a "Clear" button that resets transcript and results.

### FR3. Periodic analysis
- Every 10-15 seconds (configurable constant, default 12s), if the finalised transcript has grown since the last analysis, send the **full transcript so far** to the backend (context matters).
- Never have two analysis requests in flight at once; skip the tick if one is pending.
- Cap transcript length sent to the backend (e.g. last ~4000 characters) to keep requests small.
- Also trigger one final analysis when the user presses Stop.

### FR4. Backend endpoint
- Reuse the existing Gemini analysis logic. If the current analysis endpoint only accepts audio, add ONE new text-only endpoint, e.g. `POST /api/analyze-live`, that accepts `{ "transcript": "..." }` and calls the same shared analysis function. Do not duplicate or fork the prompt logic; refactor minimally to share it if needed.
- Input validation: reject empty transcripts and transcripts over the max length with a clear 4xx error.
- Response must match the existing analysis schema: risk category, indicative score 0-100, detected indicators, evidence phrases (quotes from the supplied text), explanation, recommended action.
- Validate Gemini output before returning it (valid JSON, allowed category values, score within 0-100, evidence phrases present in the transcript). On invalid output return a structured error, not a crash.
- The prompt must keep the existing guidance: consider legitimate explanations and uncertainty; do not flag a conversation just because it mentions a bank, police, money, or an emergency.
- Do not hardcode any assessments.

### FR5. Results display
After each response update, on the same page:
- Risk category and the indicative score (0-100), labelled "Indicative risk score" (not a probability).
- Detected indicators and evidence phrases.
- Short explanation and recommended action.
- "Last updated" time and an "Analysing..." state while a request is pending.
- Score and category may go up or down between updates. Do not make them sticky/monotonic.
- Use the same category naming as the rest of the site (confirm in Phase 1 whether it is LOW/MEDIUM/HIGH or Safe/Suspicious/Critical and stay consistent).

### FR6. Error handling
- If a request fails, times out (15s), or returns invalid data: keep the last good result visible and show a small "Update failed, retrying" notice. Do not crash or clear the screen.
- On rate-limit (HTTP 429 or Gemini quota error): back off (e.g. double the interval up to 30s) and retry; show "Rate limited, slowing down".
- After 3 consecutive failures, stop auto-analysis and show "Live analysis paused" with a Retry button.

### FR7. Privacy
- Do NOT upload or store audio. Speech-to-text stays in the browser.
- Do NOT write live sessions to `incidents.db` and do NOT affect the dashboard counts. (Keep this off by default.)
- Do not log full transcripts in server logs. Log only request status and timing.
- Gemini API key stays server-side in the environment file.
- Show the line: "Audio is not stored. Text is sent for analysis to assess risk."

### FR8. Rate and cost control
- Minimum 10s between analysis requests, enforced on the frontend.
- Add a simple server-side per-IP limit (e.g. 10 requests/minute) if the framework makes this easy; otherwise skip and mention it in the report.

---

## 6. NON-FUNCTIONAL REQUIREMENTS
- Works on the deployed site over HTTPS (mic access requires HTTPS or localhost).
- Backend must be reachable from the deployed frontend. Confirm the API base URL is set through an environment variable, and CORS allows the deployed frontend origin. Report where the backend is hosted; if it only runs locally, say so clearly.
- Mobile layout is not required, but the page must not break on a laptop screen.
- Do not add new heavy dependencies. Prefer built-in browser APIs and existing backend libraries.

---

## 7. ACCEPTANCE TESTS (RUN AND REPORT EACH)

| # | Test | Expected |
|---|------|----------|
| T1 | Open page in Chrome, press Start, allow mic, speak | Transcript appears live |
| T2 | Read the scam script (bank impersonation, urgency, OTP, secrecy, threats) | Score rises across updates and ends HIGH/Critical; indicators include impersonation, urgency, OTP request, secrecy, pressure |
| T3 | Read a legitimate script (genuine bank appointment reminder, no OTP/pressure) | Stays LOW/Safe |
| T4 | Read a genuine emergency (family member in hospital asking for help) | Not flagged HIGH on urgency alone |
| T5 | Stay silent 60s | No crash; no analysis requests sent while transcript is unchanged |
| T6 | Press Stop, then Start again | Works, new session |
| T7 | Stop the backend mid-session | Last result stays; "retrying" notice; pauses after 3 failures; Retry works |
| T8 | Send empty and oversized transcript directly to the endpoint | Clear 4xx error, no crash |
| T9 | Deny mic permission | Clear message |
| T10 | Open in a non-Chrome browser | "Needs Chrome" message |
| T11 | Existing Upload flow with a synthetic recording | Still works exactly as before |
| T12 | Three scripted demos | Still work |
| T13 | Dashboard counts before and after a live session | Unchanged |
| T14 | Run on the deployed (Vercel) URL | Same behaviour as local |
| T15 | Search the frontend bundle and repo for the API key | Not present |

---

## 8. DELIVERABLES
1. Working Live Analysis page and endpoint.
2. A list of every file changed or created.
3. Test results table (pass/fail per test above, with notes). Do not mark anything as passed unless it was actually run.
4. Known limitations (for example speech recognition accuracy with Indian accents, Chrome-only, internet needed, rate limits).
5. Any deviation from this PRD, with the reason.

## 9. ROLLBACK
Before editing, create a git branch or copy of the project. All changes should be additive so that removing the new page and endpoint restores the previous state.

## 10. CUT-OFF
If this is not working end to end on the deployed site by Friday evening, stop and leave the rest of the project untouched.
