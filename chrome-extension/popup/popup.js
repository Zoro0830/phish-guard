document.addEventListener("DOMContentLoaded", () => {
  const scanBtn = document.getElementById("scanBtn");
  const result = document.getElementById("result");
  const urlText = document.getElementById("urlText");
  const urlDot = document.getElementById("urlDot");

  // Show current tab URL on load
  if (chrome && chrome.tabs) {
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      if (tabs && tabs[0] && tabs[0].url) {
        try {
          const u = new URL(tabs[0].url);
          urlText.textContent = u.hostname + u.pathname.slice(0, 30);
        } catch {
          urlText.textContent = tabs[0].url.slice(0, 40);
        }
      }
    });
  }

  scanBtn.addEventListener("click", () => {
    scanBtn.disabled = true;
    scanBtn.textContent = "Scanning...";

    result.innerHTML = `
      <div class="scanning">
        <div class="spin"></div>
        <span>Analyzing page signals…</span>
      </div>`;

    chrome.runtime.sendMessage({ action: "analyze_page" }, response => {
      scanBtn.disabled = false;
      scanBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        Scan Current Page`;

      if (!response || response.error) {
        result.innerHTML = `<div class="idle-state" style="color:#ef4444">⚠ Scan failed. Try reloading the page.</div>`;
        return;
      }

      const { verdict, score, confidence, reasons = [], needsAIReview } = response;

      const cls =
        verdict === "LIKELY PHISHING" ? "phishing" :
        verdict === "SUSPICIOUS" ? "suspicious" : "legit";

      const icon =
        cls === "phishing" ? "🚨" :
        cls === "suspicious" ? "⚠️" : "✅";

      const label =
        cls === "phishing" ? "LIKELY PHISHING" :
        cls === "suspicious" ? "SUSPICIOUS" : "LIKELY LEGITIMATE";

      const sub =
        cls === "phishing" ? "Do not enter credentials" :
        cls === "suspicious" ? "Proceed with caution" : "Page appears safe";

      // Update URL dot
      urlDot.className = "url-dot " + cls;

      // Score bar width capped at 100
      const barWidth = Math.min(Math.round((score / 50) * 100), 100);

      // Confidence as percentage
      const confPct = Math.round(confidence * 100);

      // Reasons HTML
      const reasonsHTML = reasons.length === 0
        ? `<div class="no-signals">No suspicious signals detected.</div>`
        : reasons.map((r, i) => `
            <div class="reason-item" style="animation-delay:${i * 0.07}s">
              <span class="sev-badge sev-${r.severity}">${r.severity}</span>
              <span class="reason-text">${r.explanation}</span>
            </div>`).join("");

      const aiHTML = needsAIReview
        ? `<div class="ai-tag">⚡ AI-assisted review applied</div>`
        : "";

      result.innerHTML = `
        <div class="verdict-block ${cls}">
          <span class="verdict-icon">${icon}</span>
          <div>
            <div class="verdict-label">${label}</div>
            <div class="verdict-sub">${sub}</div>
          </div>
        </div>

        <div class="score-row">
          <div class="score-cell">
            <div class="score-val">${score}</div>
            <div class="score-lbl">Risk Score</div>
          </div>
          <div class="score-cell">
            <div class="score-val">${confPct}%</div>
            <div class="score-lbl">Confidence</div>
          </div>
        </div>

        <div class="bar-wrap">
          <div class="bar-label">Threat level</div>
          <div class="bar-track">
            <div class="bar-fill ${cls}" style="width:${barWidth}%"></div>
          </div>
        </div>

        ${reasons.length > 0 ? `<div class="reasons-header">Signals detected (${reasons.length})</div>` : ""}
        ${reasonsHTML}
        ${aiHTML}
      `;
    });
  });
});