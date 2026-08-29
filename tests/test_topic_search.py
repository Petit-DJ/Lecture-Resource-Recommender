from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_topic_search_returns_ranked_resources():
    response = client.post(
        "/api/topics/search",
        json={
            "query": "Operating Systems",
            "learner": {
                "academic_level": "fourth_year",
                "skill_level": "intermediate",
                "interests": ["practical", "open source"],
            },
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["query"] == "Operating Systems"
    assert body["topics"] == ["Operating Systems"]
    assert body["recommendations"]
    assert body["recommendations"][0]["score"] > 0
    assert "why_recommended" in body["recommendations"][0]


def test_topic_search_returns_empty_result_for_unknown_topic():
    response = client.post("/api/topics/search", json={"query": "Medieval Pottery"})

    assert response.status_code == 200
    body = response.json()
    assert body["recommendations"] == []
    assert body["message"] == "No relevant resources were found."
