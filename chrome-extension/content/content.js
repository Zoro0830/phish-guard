(() => {
  console.log("[Phish Guard] Content script loaded");

  function collectSignals() {
    const forms = document.querySelectorAll("form");
    const passwordInputs = document.querySelectorAll("input[type='password']");
    const inlineScripts = document.querySelectorAll("script:not([src])");

    const formActions = Array.from(forms)
      .map(f => f.action)
      .filter(a => a && a.length > 0);

    return {
      url: window.location.href,
      passwordCount: passwordInputs.length,
      formCount: forms.length,
      inlineScriptCount: inlineScripts.length,
      formActions
    };
  }

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "analyze_page") {
      try {
        sendResponse({ signals: collectSignals() });
      } catch {
        sendResponse({ error: "Signal collection failed" });
      }
    }
    return true;
  });
})();
