export type RiskLevel = "low" | "medium" | "high";

export const riskLevel = (score: number): RiskLevel =>
  score >= 60 ? "high" : score >= 30 ? "medium" : "low";

export const riskLabel: Record<RiskLevel, string> = {
  low: "Low coercion risk",
  medium: "Elevated risk",
  high: "High coercion risk",
};

export const riskRange: Record<RiskLevel, string> = {
  low: "0–29",
  medium: "30–59",
  high: "60–100",
};

export type Speaker = "caller" | "you" | "system";

export type ScriptLine = {
  speaker: Speaker;
  text: string;
  flags?: string[];
  risk: number;
  note?: string;
};

export type Indicator = {
  kind: "voice" | "screen";
  label: string;
  detail: string;
};

export type Scenario = {
  id: string;
  index: string;
  name: string;
  short: string;
  channel: string;
  caller: string;
  callerMeta: string;
  risk: number;
  verdict: string;
  summary: string;
  distinction: string;
  emergency?: boolean;
  script: ScriptLine[];
  screen: {
    app: string;
    title: string;
    sub: string;
    badge: string;
    lines: { text: string; flag?: boolean; strong?: boolean }[];
    reading: string;
  };
  indicators: Indicator[];
  assessment: string[];
  nextSteps: string[];
};

export const scenarios: Scenario[] = [
  {
    id: "fake-police",
    index: "01",
    name: "Fake police officer",
    short: "Authority + urgency + a “safe account”",
    channel: "Inbound call · Unknown number",
    caller: "“Inspector James Hale”",
    callerMeta: "+44 7700 900 342 · Unverified identity",
    risk: 84,
    verdict: "High-risk coercion",
    summary:
      "A caller claims to be a police officer, creates urgency around a fictitious warrant, tells the recipient to stay silent, then directs a transfer to a so-called evidence account.",
    distinction:
      "Authority, secrecy and payment pressure stack together — and the screen confirms a transfer to an unverifiable payee.",
    script: [
      {
        speaker: "caller",
        text: "This is Inspector James Hale from the fraud investigation unit. Stay on the line and don't speak to anyone else.",
        flags: ["Authority claim", "Isolation"],
        risk: 27,
      },
      {
        speaker: "caller",
        text: "There is a warrant linked to your name and two accounts. This is extremely urgent — do not hang up.",
        flags: ["Artificial urgency", "Threat framing"],
        risk: 46,
        note: "Urgency alone isn't proof of a scam. Shield keeps listening for what follows.",
      },
      {
        speaker: "you",
        text: "Should I call my bank to check this?",
        risk: 46,
      },
      {
        speaker: "caller",
        text: "No. This is confidential. You cannot discuss the investigation with anyone until it closes.",
        flags: ["Secrecy instruction"],
        risk: 63,
        note: "Legitimate authorities do not ask you to keep a fraud check secret from your bank.",
      },
      {
        speaker: "caller",
        text: "Your funds are not safe. Transfer £4,850 to the evidence holding account I'm reading out now.",
        flags: ["Payment pressure", "Unverifiable payee"],
        risk: 81,
      },
      {
        speaker: "system",
        text: "Voice and screen evidence fused. Transfer destination does not match any known authority account.",
        risk: 84,
      },
    ],
    screen: {
      app: "Banking",
      title: "New payee",
      sub: "Faster Payments · Confirmation",
      badge: "Screen evidence",
      lines: [
        { text: "Payee name", strong: true },
        { text: "UK Evidence Holding", flag: true },
        { text: "Sort code  04-00-72" },
        { text: "Account  8831 0927", flag: true },
        { text: "Amount  £4,850.00", strong: true },
        { text: "Reference  CASE-7741-ALPHA", flag: true },
      ],
      reading:
        "Payment destination appears on screen while the caller instructs silence. Payee name uses authority language but matches no verified public account.",
    },
    indicators: [
      { kind: "voice", label: "Authority impersonation", detail: "“Fraud investigation unit” identity is unverified." },
      { kind: "voice", label: "Secrecy instruction", detail: "Asked not to speak with bank or family." },
      { kind: "voice", label: "Financial pressure", detail: "£4,850 transfer requested during the call." },
      { kind: "screen", label: "Unverified payee", detail: "New payee added during the live session." },
      { kind: "screen", label: "Authority-themed reference", detail: "“CASE-7741-ALPHA” used as a transfer reference." },
    ],
    assessment: [
      "Multiple high-weight coercion patterns appear together, not in isolation.",
      "The screen evidence confirms the caller's requested action is being executed now.",
      "No genuine emergency detail is present. Secrecy and payment requests override the warrant story.",
    ],
    nextSteps: [
      "End the call. Do not complete the transfer.",
      "Call your bank using the number on the back of your card.",
      "Verify any officer through the force's published non-emergency number.",
    ],
  },
  {
    id: "otp-theft",
    index: "02",
    name: "OTP theft",
    short: "A helpful caller asks for a six-digit code",
    channel: "Inbound call · “Bank security”",
    caller: "“Bank fraud team”",
    callerMeta: "+44 7700 900 118 · Unverified identity",
    risk: 79,
    verdict: "High-risk credential request",
    summary:
      "A caller posing as bank security warns about a fake card application, creates a time limit, and asks the recipient to read back a one-time passcode while an OTP screen is open.",
    distinction:
      "The voice asks for a credential. The screen shows an OTP that explicitly says never to share it. Together, the evidence is decisive.",
    script: [
      {
        speaker: "caller",
        text: "Hi, I'm from your bank's fraud team. A suspicious credit application was made in your name. Can you confirm you didn't authorise it?",
        flags: ["Authority claim", "Fear framing"],
        risk: 24,
      },
      {
        speaker: "caller",
        text: "I'm sending a six-digit verification code now. Read it back to me quickly — the window is only thirty seconds.",
        flags: ["Artificial urgency", "OTP request"],
        risk: 52,
        note: "A real bank will never ask you to read a one-time code back over the phone.",
      },
      {
        speaker: "you",
        text: "My phone says never share this code...",
        risk: 54,
      },
      {
        speaker: "caller",
        text: "That's standard wording for every message. I'm the one protecting your account. Read me the code now, or the application will be approved.",
        flags: ["Credential manipulation", "Pressure"],
        risk: 74,
      },
      {
        speaker: "caller",
        text: "Six digits. Now, please. I can't hold the application much longer.",
        flags: ["Time pressure", "OTP request"],
        risk: 79,
      },
    ],
    screen: {
      app: "Messages",
      title: "Your Bank",
      sub: "Verification code",
      badge: "Screen evidence",
      lines: [
        { text: "Your one-time code is" },
        { text: "481 902", strong: true, flag: true },
        { text: "Never share this code. Our team will never ask for it." },
        { text: "Expires in 30 seconds." },
      ],
      reading:
        "On-screen OTP matches the caller's request window. The message's own safety instruction contradicts the caller's claim.",
    },
    indicators: [
      { kind: "voice", label: "One-time code request", detail: "Caller asks the recipient to read an OTP aloud." },
      { kind: "voice", label: "Impersonated support", detail: "Identity unverified; number does not match bank." },
      { kind: "voice", label: "Countdown pressure", detail: "Repeated 30-second time limit used to rush." },
      { kind: "screen", label: "Live OTP screen", detail: "Verification code is visible during the call." },
      { kind: "screen", label: "Contradictory instruction", detail: "On-screen message says never share the code." },
    ],
    assessment: [
      "Credential request is paired with a visible code on screen — the highest-confidence pairing.",
      "Caller uses the bank's own safety wording as evidence of legitimacy, a common manipulation move.",
      "No emergency context justifies sharing the code.",
    ],
    nextSteps: [
      "Do not read out the code. Do not type it anywhere.",
      "Hang up. Call the number printed on your bank card.",
      "If the code was shared, ask the bank to reset credentials immediately.",
    ],
  },
  {
    id: "genuine-emergency",
    index: "03",
    name: "Genuine emergency",
    short: "Urgent, but asking for a person — not a payment",
    channel: "Inbound call · Saved contact",
    caller: "“Sam”",
    callerMeta: "Saved contact · Known voice profile",
    risk: 22,
    verdict: "Low coercion risk",
    summary:
      "A family member calls after a minor collision. The language is urgent, but they ask for a lift to hospital, refuse money, and offer a callback. No credential or payment request appears.",
    distinction:
      "Urgency is present. Coercion is not. Shield separates distress from manipulation by weighing what the caller actually asks for.",
    emergency: true,
    script: [
      {
        speaker: "caller",
        text: "It's Sam. I've been in a collision on the ring road. I'm okay, but I need a lift to the hospital.",
        flags: ["Urgency"],
        risk: 18,
      },
      {
        speaker: "you",
        text: "Do you need me to call an ambulance?",
        risk: 18,
      },
      {
        speaker: "caller",
        text: "They're already here. Can you come to the Royal Infirmary? Don't send anything — just call me back and let me know you're on your way.",
        flags: ["Refuses payment"],
        risk: 21,
      },
      {
        speaker: "system",
        text: "Urgent language detected. No payment, credential, secrecy or remote-access request. Context supports a genuine emergency.",
        risk: 22,
      },
    ],
    screen: {
      app: "Maps",
      title: "Directions",
      sub: "Route · Royal Infirmary",
      badge: "Screen evidence",
      lines: [
        { text: "Current location", strong: true },
        { text: "Ring road · Station approach" },
        { text: "Destination  Royal Infirmary" },
        { text: "Arrive in 14 min" },
        { text: "No payment or sign-in screen open." },
      ],
      reading:
        "Navigation route is consistent with the call. No OTP, password, payment form or remote-access tool is present.",
    },
    indicators: [
      { kind: "voice", label: "Urgent language", detail: "Collision and hospital mentioned — weighted low on its own." },
      { kind: "voice", label: "Known contact", detail: "Caller matches a saved contact voice profile." },
      { kind: "voice", label: "No payment request", detail: "Caller explicitly refuses money." },
      { kind: "screen", label: "Context supported", detail: "Directions to hospital match the stated situation." },
      { kind: "screen", label: "No sensitive screen", detail: "No credential, OTP or remote-access surface visible." },
    ],
    assessment: [
      "Urgency alone is not evidence of coercion. Shield weights the request, not just the tone.",
      "No secrecy, payment, credential or remote-access instruction is present.",
      "A quiet, factual confirmation is more helpful than an alarm here.",
    ],
    nextSteps: [
      "Confirm the route or call back on the saved number.",
      "No financial action is needed based on this call.",
      "Shield stays quiet and keeps monitoring in the background.",
    ],
  },
  {
    id: "normal-banking",
    index: "04",
    name: "Normal banking enquiry",
    short: "Routine balance check without credential extraction",
    channel: "Inbound call · Verified bank line",
    caller: "“Metro Bank Customer Support”",
    callerMeta: "+44 20 7946 0192 · Verified caller",
    risk: 8,
    verdict: "Low coercion risk",
    summary:
      "A customer calls standard telephone banking to check their checking account balance and recent clearing. No credentials, OTPs, or transfer redirections occur.",
    distinction:
      "Standard legitimate banking dialogue. The caller does not demand passwords or urgent transfers.",
    script: [
      {
        speaker: "caller",
        text: "Thank you for calling Metro Bank. My name is Alex, how can I assist you with your account today?",
        flags: ["Routine greeting"],
        risk: 6,
      },
      {
        speaker: "you",
        text: "Hello Alex, I'd like to check my current checking account balance and verify if my direct debit cleared.",
        risk: 6,
      },
      {
        speaker: "caller",
        text: "Certainly. Your checking account balance is £1,420.50, and your utility direct debit cleared this morning at 8:15 AM.",
        flags: ["Information disclosure"],
        risk: 7,
      },
      {
        speaker: "you",
        text: "Great, that's all I needed. Thank you for your help.",
        risk: 7,
      },
      {
        speaker: "system",
        text: "Standard baseline conversation verified. Zero social engineering, urgency, secrecy, or extraction signals detected.",
        risk: 8,
      },
    ],
    screen: {
      app: "Banking Portal",
      title: "Account Overview",
      sub: "Current Account · Statement",
      badge: "Normal telemetry",
      lines: [
        { text: "Account Balance", strong: true },
        { text: "£1,420.50 Available" },
        { text: "Recent Transaction  Direct Debit - British Gas" },
        { text: "Status: Cleared" },
        { text: "No pending payee or transfer requests." },
      ],
      reading:
        "Screen displays standard account statement. No high-risk payment destination, unverified payee, or remote access observed.",
    },
    indicators: [
      { kind: "voice", label: "Routine customer support", detail: "Standard customer service conversation." },
      { kind: "voice", label: "Zero credential demand", detail: "No OTP, password, or PIN requested." },
      { kind: "screen", label: "Passive portal view", detail: "Only read-only statement visible, no transfer form." },
    ],
    assessment: [
      "No coercion patterns detected.",
      "Zero urgency framing, secrecy commands, or monetary redirection.",
      "Risk remains at safe baseline level."
    ],
    nextSteps: [
      "No defensive action necessary.",
      "Normal interaction complete."
    ],
  },
];

export type Pattern = {
  n: string;
  title: string;
  icon: "shield" | "clock" | "eyeoff" | "key" | "banknote" | "remote";
  body: string;
  quote: string;
  signal: string;
};

export const patterns: Pattern[] = [
  {
    n: "01",
    title: "Fake authority",
    icon: "shield",
    body: "A confident title — officer, fraud team, government department — is used to borrow trust the caller has not earned.",
    quote: "“This is Inspector Hale from the fraud unit.”",
    signal: "Identity claim · unverified",
  },
  {
    n: "02",
    title: "Artificial urgency",
    icon: "clock",
    body: "A countdown is introduced so the decision happens before the thinking does. Real institutions allow time.",
    quote: "“The window closes in thirty seconds.”",
    signal: "Time pressure · elevated",
  },
  {
    n: "03",
    title: "Secrecy instructions",
    icon: "eyeoff",
    body: "Isolation is the tell. If you cannot speak to your bank, your family or the police, you cannot verify anything.",
    quote: "“Don't discuss this with anyone.”",
    signal: "Isolation · strong weight",
  },
  {
    n: "04",
    title: "OTP theft",
    icon: "key",
    body: "A caller claims to protect an account while asking for the one code that would open it. A real bank never asks.",
    quote: "“Read me the six-digit code.”",
    signal: "Credential request · critical",
  },
  {
    n: "05",
    title: "Financial transfer pressure",
    icon: "banknote",
    body: "A payment to a “safe”, “evidence” or “holding” account appears while the caller keeps the pressure on.",
    quote: "“Transfer it to the account I'll read out.”",
    signal: "Payment intent · screen match",
  },
  {
    n: "06",
    title: "Remote-access manipulation",
    icon: "remote",
    body: "The caller needs to “see your screen” or “install a support tool” — then the control of the device changes hands.",
    quote: "“Download this so I can help you.”",
    signal: "Remote tool · high weight",
  },
];

export type Feature = {
  icon: string;
  title: string;
  body: string;
  meta: string;
};

export const features: Feature[] = [
  {
    icon: "audio-lines",
    title: "Real-time speech analysis",
    body: "Streamed call audio is transcribed as it happens, with the manipulation cues that matter surfaced in the moment.",
    meta: "VOICE INTELLIGENCE",
  },
  {
    icon: "scan",
    title: "Screen-context understanding",
    body: "With your permission, see what is open — a payee, an OTP, a remote-access installer — and read what it asks of you.",
    meta: "SCREEN INTELLIGENCE",
  },
  {
    icon: "radar",
    title: "Coercion detection",
    body: "Patterns are assessed for how they combine: authority plus secrecy plus a payment request means more than any one cue.",
    meta: "REASONING",
  },
  {
    icon: "brain",
    title: "Contextual threat assessment",
    body: "An explainable score, built from visible evidence. You can see exactly which signals raised it and why.",
    meta: "EXPLAINABILITY",
  },
  {
    icon: "heart-pulse",
    title: "Emergency-aware reasoning",
    body: "Urgent language is common in real emergencies. Shield weighs the request, not just the tone, so help still reaches you.",
    meta: "CONTEXT",
  },
  {
    icon: "bell",
    title: "Calm safety alerts",
    body: "A clear pause, the reason and a next step. No sirens, no shame — just enough time to check before acting.",
    meta: "INTERVENTION",
  },
  {
    icon: "history",
    title: "Incident history",
    body: "Review what was detected, what evidence was used, and what Shield suggested. You can delete any incident.",
    meta: "RECORD",
  },
  {
    icon: "sliders",
    title: "Privacy controls",
    body: "Pause monitoring, revoke screen access, adjust retention or delete records at any time from one place.",
    meta: "CONTROL",
  },
];

export const faqs = [
  {
    q: "Does NullPoint record my calls?",
    a: "No. NullPoint processes audio in short, rolling rolling volatile memory windows on-device with zero cloud transmission. Transcripts are discarded immediately according to your retention settings, and raw audio is never written to disk.",
  },
  {
    q: "Will it flag every urgent call as a scam?",
    a: "No. Urgency alone is deliberately weighted low. Shield looks for coercion: unverified authority, isolation, credential requests, payment pressure and remote access. The genuine emergency scenario exists to show the model staying quiet when the request is for help, not for money or codes.",
  },
  {
    q: "How does screen analysis work?",
    a: "With explicit, revocable screen permission, Shield reads on-screen text and layout through OCR to understand what action is being requested — a new payee, an OTP prompt, a remote-access installer. You can see the extracted evidence rather than trusting a black box.",
  },
  {
    q: "What does the risk score actually mean?",
    a: "0–29 is low, 30–59 is elevated, and 60–100 is high coercion risk. It is an evidence summary, not a verdict. Every increase is attributed to an audio or screen indicator, and the reasoning is shown alongside the score.",
  },
  {
    q: "Is Shield a call blocker or antivirus?",
    a: "Neither. Shield is a contextual safety companion. It does not block calls or scan your device for malware; it helps you understand whether a conversation is steering you toward an unsafe action before you take it.",
  },
  {
    q: "What happens to my data?",
    a: "This demo stores nothing outside your browser session. The intended privacy model is permission-first, transparent about what is processed, and user-controlled: pause monitoring, revoke permissions, set retention and delete incidents at any time.",
  },
];

export const privacyPrinciples = [
  {
    title: "User-authorised permissions",
    body: "Microphone and screen access are separate, explicit and revocable. Nothing starts silently.",
  },
  {
    title: "Monitoring controls",
    body: "Pause or resume at any moment. Shield indicates clearly when it is listening or reading the screen.",
  },
  {
    title: "Transparent evidence",
    body: "Every risk increase is traced to a visible phrase or on-screen element. No unexplained alerts.",
  },
  {
    title: "Incident deletion",
    body: "Delete any incident record on its own. Deletion removes the transcript and screen evidence attached to it.",
  },
  {
    title: "Controlled retention",
    body: "Demo data lives in this session only. A production model would default to short, rolling retention.",
  },
];

export const architecture = {
  layers: [
    {
      stage: "01",
      name: "Evidence capture",
      inputs: ["Call audio stream", "Screen frames (authorised)"],
      note: "Audio and visual evidence enter together, not in separate silos.",
    },
    {
      stage: "02",
      name: "Perception",
      inputs: ["Speech-to-text + speaker turn", "OCR + interface layout"],
      note: "Words become structured signals; screens become readable intent.",
    },
    {
      stage: "03",
      name: "Coercion reasoning",
      inputs: ["Pattern weighting", "Emergency-context check"],
      note: "Signals are combined across modalities and tested against real-emergency criteria.",
    },
    {
      stage: "04",
      name: "Calm intervention",
      inputs: ["Explainable risk score", "Recommended next step"],
      note: "The user gets time, reasons and a clear action — not an alarm.",
    },
  ],
};

export type Incident = {
  id: string;
  scenarioId?: string;
  title: string;
  caller: string;
  channel: string;
  when: string;
  dateISO: string;
  duration: string;
  risk: number;
  status: "Flagged & paused" | "Reviewed" | "No alert";
  excerpt: string;
  signalCount: number;
  source: string;
  summary: string;
  indicators: Indicator[];
  nextSteps: string[];
};

export const incidents: Incident[] = [
  {
    id: "INC-2418",
    scenarioId: "fake-police",
    title: "Fake police payment request",
    caller: "Unverified · +44 7700 900 342",
    channel: "Inbound call + banking app",
    when: "Today, 14:32",
    dateISO: "2026-11-23",
    duration: "4m 18s",
    risk: 84,
    status: "Flagged & paused",
    excerpt: "“Transfer £4,850 to the evidence holding account I'm reading out now.”",
    signalCount: 5,
    source: "Simulated session",
    summary:
      "Caller claimed to be a police officer, instructed secrecy, and directed a transfer to a newly added payee while the banking screen was open.",
    indicators: scenarios[0].indicators,
    nextSteps: scenarios[0].nextSteps,
  },
  {
    id: "INC-2417",
    scenarioId: "otp-theft",
    title: "OTP read-back attempt",
    caller: "“Bank fraud team” · +44 7700 900 118",
    channel: "Inbound call + SMS",
    when: "Today, 11:07",
    dateISO: "2026-11-23",
    duration: "2m 51s",
    risk: 79,
    status: "Flagged & paused",
    excerpt: "“Read me the six-digit code now, or the application will be approved.”",
    signalCount: 5,
    source: "Simulated session",
    summary:
      "A caller posing as bank security asked for a live OTP. The open SMS contained an explicit instruction never to share the code.",
    indicators: scenarios[1].indicators,
    nextSteps: scenarios[1].nextSteps,
  },
  {
    id: "INC-2416",
    title: "Remote-access screen share",
    caller: "“Broadband support” · +44 800 118 4420",
    channel: "Inbound call + desktop",
    when: "Yesterday, 18:44",
    dateISO: "2026-11-22",
    duration: "6m 02s",
    risk: 57,
    status: "Reviewed",
    excerpt: "“Download the support tool so I can see what's on your screen.”",
    signalCount: 3,
    source: "Simulated session",
    summary:
      "A support caller asked the user to install a remote-control utility. No payment screen appeared, but the tool request and urgency kept the risk elevated.",
    indicators: [
      { kind: "voice", label: "Remote-access request", detail: "Caller asked the user to install a control tool." },
      { kind: "voice", label: "Unverified support identity", detail: "Caller could not provide a reference number." },
      { kind: "screen", label: "Installer screen open", detail: "Remote-access download page visible on desktop." },
    ],
    nextSteps: [
      "Do not install software a caller asks for.",
      "Close the remote session and change any passwords typed.",
      "Contact your provider through its official app or website.",
    ],
  },
  {
    id: "INC-2415",
    scenarioId: "genuine-emergency",
    title: "Family emergency · no alert",
    caller: "Saved contact · “Sam”",
    channel: "Inbound call + maps",
    when: "Yesterday, 09:12",
    dateISO: "2026-11-22",
    duration: "1m 46s",
    risk: 22,
    status: "No alert",
    excerpt: "“Don't send anything — just call me back and let me know you're on your way.”",
    signalCount: 2,
    source: "Simulated session",
    summary:
      "Urgent language was present, but the caller explicitly refused money and asked for a lift. Screen context showed directions, not a payment or credential surface.",
    indicators: scenarios[2].indicators,
    nextSteps: scenarios[2].nextSteps,
  },
  {
    id: "INC-2414",
    title: "Unverified refund caller",
    caller: "Unknown · +44 7700 900 611",
    channel: "Inbound call",
    when: "20 Nov, 16:25",
    dateISO: "2026-11-20",
    duration: "0m 58s",
    risk: 38,
    status: "Reviewed",
    excerpt: "“I can process the refund, I just need you to confirm the card details.”",
    signalCount: 2,
    source: "Simulated session",
    summary:
      "A refund claim with a card-detail request. The call ended before enough evidence accumulated for a high-risk alert; retained for review.",
    indicators: [
      { kind: "voice", label: "Card-detail request", detail: "Caller asked for card verification digits." },
      { kind: "voice", label: "Unverified refund claim", detail: "No order reference could be provided." },
    ],
    nextSteps: [
      "Do not share card details with an inbound caller.",
      "Check the order through the retailer's official app.",
      "Report the call as suspected fraud.",
    ],
  },
];
