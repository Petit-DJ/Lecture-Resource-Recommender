import json
import logging
import os
import socket
import urllib.error
import urllib.request
from typing import Any

from pydantic import BaseModel, Field, ValidationError, field_validator
from pydantic_core import PydanticCustomError

logger = logging.getLogger(__name__)


class GeminiError(RuntimeError):
    pass


class GeminiConfigurationError(GeminiError):
    pass


class GeminiResourceRecommendation(BaseModel):
    resource_id: str = Field(min_length=1)
    reason: str = Field(min_length=1, max_length=500)


class GeminiRecommendationResponse(BaseModel):
    recommendations: list[GeminiResourceRecommendation] = Field(default_factory=list)


class GeminiExtractedTopics(BaseModel):
    topics: list[str] = Field(min_length=1, max_length=20)

    @field_validator("topics")
    @classmethod
    def validate_topics(cls, topics: list[str]) -> list[str]:
        cleaned = []
        seen = set()
        for topic in topics:
            normalized = topic.strip()
            if not normalized:
                raise PydanticCustomError("empty_topic", "Extracted topics must not be blank.")
            if len(normalized) > 200:
                raise PydanticCustomError("topic_too_long", "Extracted topics must be 200 characters or fewer.")
            key = normalized.casefold()
            if key not in seen:
                cleaned.append(normalized)
                seen.add(key)
        return cleaned


class GeminiClient:
    def __init__(self, api_key: str | None = None, model: str | None = None, timeout_seconds: float = 12.0):
        env = _load_local_env()
        self.api_key = api_key or os.getenv("GEMINI_API_KEY") or env.get("GEMINI_API_KEY")
        self.model = model or os.getenv("GEMINI_MODEL") or env.get("GEMINI_MODEL", "gemini-3.5-flash")
        self.timeout_seconds = float(os.getenv("GEMINI_TIMEOUT_SECONDS") or env.get("GEMINI_TIMEOUT_SECONDS", timeout_seconds))

    def analyze_search(
        self,
        query: str,
        topics: list[str],
        candidates: list[dict[str, Any]],
    ) -> GeminiRecommendationResponse:
        prompt = (
            "Select and rank useful learning resources from the provided candidate catalog only. "
            "Do not invent resources, URLs, or IDs. Return JSON with recommendations containing "
            "resource_id and reason.\n\n"
            f"Query: {query}\n"
            f"Topics: {json.dumps(topics)}\n"
            f"Candidates: {json.dumps(candidates)}"
        )
        return GeminiRecommendationResponse.model_validate(self._generate_json(prompt))

    def analyze_notes(self, notes: str) -> GeminiExtractedTopics:
        prompt = (
            "Extract the meaningful academic concepts and topics actually present in these lecture notes. "
            "Prefer specific academic concepts over extremely broad labels. Avoid ordinary filler words. "
            "Do not invent topics that are not supported by the notes. Avoid duplicates and normalize "
            "obvious variations. Return only structured JSON in this exact schema: "
            "{\"topics\": [\"Topic Name\"]}.\n\n"
            f"Notes: {notes}"
        )
        return GeminiExtractedTopics.model_validate(self._generate_json(prompt))

    def _generate_json(self, prompt: str) -> dict[str, Any]:
        if not self.api_key:
            raise GeminiConfigurationError("GEMINI_API_KEY is not configured.")

        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent"
            f"?key={self.api_key}"
        )
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"response_mime_type": "application/json"},
        }
        request = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )

        try:
            with urllib.request.urlopen(request, timeout=self.timeout_seconds) as response:
                body = json.loads(response.read().decode("utf-8"))
        except (TimeoutError, socket.timeout, urllib.error.URLError, urllib.error.HTTPError, json.JSONDecodeError) as exc:
            logger.warning("Gemini request failed: %s", describe_gemini_exception(exc))
            raise GeminiError("Gemini request failed.") from exc

        try:
            text = body["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(text)
            if not isinstance(parsed, dict):
                raise GeminiError("Gemini returned non-object JSON.")
            return parsed
        except (KeyError, IndexError, TypeError, json.JSONDecodeError, ValidationError, GeminiError) as exc:
            logger.warning("Gemini response parsing failed: %s", describe_gemini_exception(exc))
            raise GeminiError("Gemini response could not be parsed.") from exc


def _load_local_env() -> dict[str, str]:
    env_path = os.getenv("ENV_FILE", ".env")
    values = {}
    if not os.path.exists(env_path):
        return values

    with open(env_path, "r", encoding="utf-8-sig") as file:
        for line in file:
            stripped = line.strip()
            if not stripped or stripped.startswith("#") or "=" not in stripped:
                continue
            key, value = stripped.split("=", 1)
            values[key.strip()] = value.strip().strip('"').strip("'")
    return values


def describe_gemini_exception(exc: BaseException) -> str:
    if isinstance(exc, urllib.error.HTTPError):
        return f"{type(exc).__name__}(status={exc.code}, reason={exc.reason})"
    if isinstance(exc, urllib.error.URLError):
        return f"{type(exc).__name__}(reason={type(exc.reason).__name__})"
    if isinstance(exc, (TimeoutError, socket.timeout)):
        return f"{type(exc).__name__}(timeout)"
    if isinstance(exc, json.JSONDecodeError):
        return f"{type(exc).__name__}(invalid_json)"
    if isinstance(exc, ValidationError):
        return f"{type(exc).__name__}(validation_failed)"
    return type(exc).__name__
