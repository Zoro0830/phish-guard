import { analyzeSignals } from "./rules.js";

console.log("[Phish Guard] Service Worker Active");

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action !== "analyze_page") return;

  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    if (!tabs || !tabs.length) {
      sendResponse({ error: "No active tab" });
      return;
    }

    chrome.tabs.sendMessage(
      tabs[0].id,
      { action: "analyze_page" },
      response => {
        if (chrome.runtime.lastError || !response?.signals) {
          sendResponse({ error: "Content script not responding" });
          return;
        }

        const analysis = analyzeSignals(response.signals);

        if (!analysis.needsAIReview) {
          sendResponse(analysis);
          return;
        }

        fetch("http://localhost:5000/ai-review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(analysis)
        })
          .then(r => r.json())
          .then(ai => {
            if (ai.aiOpinion === "LEGITIMATE_PATTERN") {
              analysis.verdict = "LIKELY LEGITIMATE";
            }
            sendResponse(analysis);
          })
          .catch(() => sendResponse(analysis));
      }
    );
  });

  return true;
});
