from fastapi.testclient import TestClient

from app.integrations.gemini import GeminiClient, GeminiError
from app.main import app


client = TestClient(app)


def test_extract_topics_from_valid_lecture_notes(monkeypatch):
    def fake_generate_json(self, prompt):
        assert "Virtual memory" in prompt
        return {
            "topics": [
                "Virtual Memory",
                "Paging",
                "Page Tables",
                "TLB",
                "Address Translation",
            ]
        }

    monkeypatch.setattr(GeminiClient, "_generate_json", fake_generate_json)

    response = client.post(
        "/api/topics/extract",
        json={
            "text": (
                "Virtual memory allows programs to use more memory than is physically available. "
                "The operating system divides memory into pages and physical memory into frames. "
                "Page tables map virtual addresses to physical addresses. The TLB caches recent "
                "address translations to speed up access."
            )
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert "topics" in body
    assert body["topics"]
    assert {"Virtual Memory", "Paging"} & set(body["topics"])


def test_extract_topics_rejects_empty_text():
    response = client.post("/api/topics/extract", json={"text": ""})

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_extract_topics_rejects_whitespace_only_text():
    response = client.post("/api/topics/extract", json={"text": "   "})

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_extract_topics_rejects_text_longer_than_50000_characters():
    response = client.post("/api/topics/extract", json={"text": "x" * 50001})

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_extract_topics_returns_503_when_gemini_fails(monkeypatch):
    def fail_analyze_notes(self, notes):
        raise GeminiError("boom")

    monkeypatch.setattr(GeminiClient, "analyze_notes", fail_analyze_notes)

    response = client.post("/api/topics/extract", json={"text": "Virtual memory and paging."})

    assert response.status_code == 503
    assert response.json() == {"detail": "Topic extraction service is currently unavailable."}


def test_extract_topics_handles_malformed_gemini_output_safely(monkeypatch):
    def fake_generate_json(self, prompt):
        return {"topics": []}

    monkeypatch.setattr(GeminiClient, "_generate_json", fake_generate_json)

    response = client.post("/api/topics/extract", json={"text": "Virtual memory and paging."})

    assert response.status_code == 503
    assert response.json() == {"detail": "Topic extraction service is currently unavailable."}
