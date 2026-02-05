# Phish Guard 🛡️  
**Explainable Phishing Detection with AI-Assisted Reasoning**

Phish Guard is a **Chrome Extension–based phishing detection system** that focuses on **explainability, context awareness, and responsible use of AI**.

Unlike traditional phishing detectors that rely on blacklists or opaque machine-learning models, Phish Guard uses **deterministic security rules** to detect phishing signals and leverages **AI only to resolve ambiguous cases**, not to blindly decide outcomes.

This project is designed as a **security engineering and AppSec learning project**, not a marketing demo.

---

## 🔍 Problem Statement

Most phishing detection tools suffer from one or more of the following problems:
- Black-box AI decisions with no explanations
- High false positives on legitimate websites
- Over-reliance on URL reputation or blocklists
- No transparency for users or analysts

Phish Guard addresses these issues by making **every decision explainable** and **auditable**.

---

## 🧠 How Phish Guard Works

Phish Guard uses a **three-layer reasoning model**:

### 1️⃣ Rule-Based Signal Detection
The extension analyzes the current webpage and extracts security-relevant signals such as:
- Presence of password input fields
- Authentication-related forms
- Excessive inline JavaScript usage
- External or insecure form submission destinations

Each signal is:
- Deterministic
- Explainable
- Logged as human-readable reasoning

---

### 2️⃣ Brand Impersonation Detection
Phish Guard detects phishing attempts that impersonate well-known brands by identifying:
- Brand names appearing in URLs or page context
- Mismatch between claimed brand and actual domain
- Form actions submitting credentials to unrelated domains

This layer helps catch **real-world phishing pages**, not just generic scams.

---

### 3️⃣ AI-Assisted Conflict Resolution (Advisory Only)
When rule-based analysis produces **ambiguous results** (e.g., legitimate login pages that resemble phishing patterns), Phish Guard:
- Sends structured signals to an AI reasoning backend
- Asks the AI to **compare patterns**, not decide verdicts
- Uses AI feedback only to **resolve conflicts**

⚠️ **AI never directly determines whether a page is phishing.**  
Final decisions always remain rule-controlled.

---

## ✅ Verdict System

Each scan produces:

- **Verdict**
  - Likely Legitimate
  - Suspicious
  - Likely Phishing
- **Risk Score**
- **Confidence Level**
- **Clear, human-readable reasons**

This makes the system suitable for:
- End users
- Security learners
- SOC / AppSec demonstrations

---
## 📸 Demo Screenshots

### Legitimate Website Detection
![Legitimate Site](screenshots/legitimate-site.png)

### Phishing Website Detection
![Phishing Site](screenshots/phishing-site.png)

### Explainable Reasons & Confidence
![Explanation](screenshots/explanation.png)
---

## 🧩 Architecture Overview
```
phish-guard/
├── chrome-extension/
│ ├── content/ → Collects page data
│ ├── background/ → Rules and logic
│ ├── popup/ → User interface
│ └── assets/ → Icons
│
├── backend/
│ └── app.py → AI reasoning (optional)
```
---

## 🛠️ Tech Stack

- **JavaScript** — Chrome Extension (Manifest V3)
- **Python** — Flask backend
- **Groq LLM API** — AI reasoning (advisory only)
- **HTML / CSS** — Extension UI

---

## 🚀 Installation & Usage

### 🔹 Chrome Extension
1. Clone this repository
2. Open `chrome://extensions`
3. Enable **Developer Mode**
4. Click **Load unpacked**
5. Select the `chrome-extension/` directory
6. Open any webpage and click **Scan Current Page**

---

### 🔹 Backend (Optional – AI Reasoning)

```bash
cd backend
pip install flask flask-cors groq
python app.py


---

export GROQ_API_KEY=your_api_key_here

The extension works without the backend.
The backend is only used for AI conflict resolution.

## ⚠️ Disclaimer

Phish Guard is an educational and research project.  
It is not a replacement for professional security software.


---

## 📄 License

MIT License
