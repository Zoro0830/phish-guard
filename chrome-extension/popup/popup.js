document.addEventListener("DOMContentLoaded", () => {
  const scanBtn = document.getElementById("scanBtn");
  const result = document.getElementById("result");

  scanBtn.addEventListener("click", () => {
    result.textContent = "Scanning current page...";

    chrome.runtime.sendMessage({ action: "analyze_page" }, response => {
      if (!response || response.error) {
        result.textContent = "Scan failed.";
        return;
      }

      let text = `Verdict: ${response.verdict}\n`;
      text += `Score: ${response.score}\n`;
      text += `Confidence: ${response.confidence}\n\n`;

      if (response.reasons.length === 0) {
        text += "No suspicious signals detected.";
      } else {
        text += "Reasons:\n";
        response.reasons.forEach(r => {
          text += `• ${r.explanation}\n`;
        });
      }

      result.textContent = text;
    });
  });
});
