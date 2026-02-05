from flask import Flask, request, jsonify
from flask_cors import CORS
from groq import Groq
import os

app = Flask(__name__)
CORS(app)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

@app.route("/ai-review", methods=["POST"])
def ai_review():
    data = request.json

    prompt = f"""
You are a security analyst.

Observed signals:
{chr(10).join("- " + r["explanation"] for r in data["reasons"])}

The domain belongs to a known service.
No credential exfiltration or redirection was observed.

Does this resemble a legitimate login page pattern
or a deceptive phishing page?

Reply with ONLY one word:
LEGITIMATE_PATTERN or PHISHING_PATTERN
"""

    response = client.chat.completions.create(
        model="llama3-70b-8192",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2
    )

    decision = response.choices[0].message.content.strip()

    return jsonify({ "aiOpinion": decision })

if __name__ == "__main__":
    app.run(port=5000)
