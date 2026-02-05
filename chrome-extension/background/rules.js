export function analyzeSignals(signals) {
  let score = 0;
  const reasons = [];

  const hostname = getHostname(signals.url);
  const trusted = isTrustedDomain(hostname);

  /* ---------- CORE RULES ---------- */

  if (signals.passwordCount > 0 && !trusted) {
    score += 15;
    reasons.push({
      id: "PASSWORD_FIELD",
      severity: "HIGH",
      explanation:
        "Password input fields were found on a domain that is not commonly trusted."
    });
  }

  if (signals.formCount > 0 && signals.passwordCount > 0 && !trusted) {
    score += 10;
    reasons.push({
      id: "AUTH_FORM",
      severity: "HIGH",
      explanation:
        "Login-related forms appear on a non-trusted domain, which is common in phishing attacks."
    });
  }

  if (signals.inlineScriptCount > 5) {
    score += 5;
    reasons.push({
      id: "INLINE_JS",
      severity: "MEDIUM",
      explanation:
        "A high amount of inline JavaScript was detected, which can sometimes hide malicious behavior."
    });
  }

  /* ---------- BRAND IMPERSONATION ---------- */

  if (detectBrandImpersonation(signals.url, signals.formActions)) {
    score += 20;
    reasons.push({
      id: "BRAND_IMPERSONATION",
      severity: "CRITICAL",
      explanation:
        "This page references a well-known brand, but the domain or form destination does not match the official service."
    });
  }

  /* ---------- VERDICT ---------- */

  let verdict = "LIKELY LEGITIMATE";
  if (score >= 30) verdict = "LIKELY PHISHING";
  else if (score >= 15) verdict = "SUSPICIOUS";

  /* ---------- CONFIDENCE ---------- */

  const phishingSignals = reasons.filter(r => r.severity === "HIGH" || r.severity === "CRITICAL").length;
  const legitimacySignals = trusted ? 1 : 0;

  const confidence =
    phishingSignals === 0
      ? 0
      : phishingSignals / (phishingSignals + legitimacySignals);

  const result = {
    verdict,
    score,
    confidence: Number(confidence.toFixed(2)),
    reasons,
    trustedBrand: trusted
  };

  result.needsAIReview =
    result.verdict !== "LIKELY LEGITIMATE" &&
    result.trustedBrand === true &&
    result.confidence < 0.6;

  return result;
}

/* ---------- HELPERS ---------- */

function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function isTrustedDomain(host) {
  const trusted = [
    "google.com",
    "facebook.com",
    "instagram.com",
    "pinterest.com",
    "github.com",
    "microsoft.com",
    "apple.com"
  ];
  return trusted.some(d => host === d || host.endsWith("." + d));
}

function detectBrandImpersonation(url, formActions) {
  const brands = [
    "google",
    "facebook",
    "instagram",
    "apple",
    "microsoft",
    "paypal"
  ];

  const hostname = getHostname(url);

  return (
    brands.some(b => url.includes(b) && !hostname.includes(b)) ||
    formActions.some(a => a && !a.includes(hostname))
  );
}
