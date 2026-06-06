# 🛡️ Phish Guard

> Explainable phishing detection Chrome extension with AI-assisted reasoning.

Phish Guard analyzes web pages in real time and tells you whether a site looks **legitimate**, **suspicious**, or **likely phishing** — with clear reasons for every decision.

---

## Screenshots

| ✅ Legitimate | ⚠️ Suspicious | 🚨 Phishing |
|---|---|---|
| ![Legitimate](screenshots/legitimate-site.png) | ![Suspicious](screenshots/suspicious-site.png) | ![Phishing](screenshots/phishing-site.png) |
| instagram.com | juice-shop.herokuapp.com | phishing-test.html |

---

## How It Works

1. **content.js** is injected into every page and collects signals: password fields, forms, inline scripts, and form action URLs.
2. **service_worker.js** receives the signals and passes them to the rules engine.
3. **rules.js** scores the page based on those signals and produces a verdict.
4. If the verdict is ambiguous and the domain is trusted, the result is escalated to the **Flask AI backend** which uses **Llama 3 (via Groq)** for a final opinion.
5. **popup.js** displays the verdict, risk score, confidence, threat bar, and per-signal explanations.

---

## Project Structure

```
Phish Guard/
├── backend/
│   ├── app.py              # Flask API — AI review endpoint
│   └── requirements.txt
└── chrome-extension/
    ├── assets/
│   │   ├── icon16.png
│   │   ├── icon48.png
│   │   └── icon128.png
    ├── background/
    │   ├── rules.js         # Scoring & verdict logic
    │   └── service_worker.js
    ├── content/
    │   └── content.js       # Page signal collector
    ├── popup/
    │   ├── popup.html
    │   ├── popup.css
    │   └── popup.js
    ├── utils/
    │   ├── brandRules.js
    │   ├── brandUtils.js
    │   └── urlUtils.js
    └── manifest.json
```

---

## Getting Started

### Prerequisites

- Python 3.9+
- Google Chrome
- A free [Groq API key](https://console.groq.com)

---

### Step 1 — Run the Backend

```bash
cd backend
pip install -r requirements.txt
```

Set your Groq API key:

**Windows (PowerShell)**
```powershell
$env:GROQ_API_KEY="your_key_here"
python app.py
```

**Mac / Linux**
```bash
export GROQ_API_KEY="your_key_here"
python app.py
```

The server runs at `http://localhost:5000`. Keep this terminal open while using the extension.

---

### Step 2 — Load the Chrome Extension

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select the `chrome-extension/` folder
5. The Phish Guard shield icon will appear in your toolbar

---

### Step 3 — Test It

1. Visit any website (e.g. `instagram.com`, `juice-shop.herokuapp.com`)
2. Click the **Phish Guard** icon in Chrome
3. Click **Scan Current Page**
4. View the verdict, score, and reasons

---

## Scoring Logic

| Signal | Severity | Score |
|--------|----------|-------|
| Password field on untrusted domain | HIGH | +15 |
| Login form on untrusted domain | HIGH | +10 |
| Excessive inline JavaScript | MEDIUM | +5 |
| Brand impersonation detected | CRITICAL | +20 |

| Total Score | Verdict |
|-------------|---------|
| 0 – 14 | ✅ Likely Legitimate |
| 15 – 29 | ⚠️ Suspicious |
| 30+ | 🚨 Likely Phishing |

---

## AI Escalation

The Flask backend is only called when **all three** conditions are met:

- Verdict is not "Likely Legitimate"
- Domain is in the trusted list
- Confidence score is below 0.6

This avoids unnecessary API calls on clear-cut cases.

The AI model used is **Llama 3 70B** via the Groq API.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Chrome Extension | Manifest V3, Vanilla JS |
| Background logic | Service Worker |
| AI Backend | Python, Flask, Groq SDK |
| AI Model | Llama 3 70B (via Groq) |

---

## Known Limitations

- The Flask backend must be running locally for AI review to work.
- Trusted domain list is small — large sites like Amazon, LinkedIn, Twitter are not yet included.
- `brandRules.js`, `brandUtils.js`, and `urlUtils.js` are currently stubs.

---

## License

MIT