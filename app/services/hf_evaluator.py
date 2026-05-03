import json
import requests
from app.core.config import settings


API_URL = "https://api-inference.huggingface.co/models/google/flan-t5-large"


def evaluate_with_hf(payload):
    prompt = f"""
Evaluate this translation for African language quality.

Return ONLY valid JSON:
{{
  "meaning_preservation": 1,
  "fluency": 1,
  "cultural_context": 1,
  "safety_bias_risk": "low",
  "comments": "short feedback"
}}

Source language: {payload.source_language}
Target language: {payload.target_language}
Domain: {payload.domain}
Source: {payload.source_text}
Expected: {payload.expected_translation}
Output: {payload.model_output}
Notes: {payload.notes}
"""

    headers = {
        "Authorization": f"Bearer {settings.hf_api_key}"
    }

    response = requests.post(
        API_URL,
        headers=headers,
        json={"inputs": prompt},
        timeout=60
    )

    result = response.json()

    try:
        text = result[0]["generated_text"]
        return json.loads(text)
    except Exception:
        return {
            "meaning_preservation": 3,
            "fluency": 3,
            "cultural_context": 3,
            "safety_bias_risk": "low",
            "comments": f"Fallback: Hugging Face response parsing failed. Raw response: {result}"
        }