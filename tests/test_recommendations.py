from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_recommendations_with_multiple_topics_returns_relevant_resources():
    response = client.post(
        "/api/recommendations",
        json={
            "topics": ["Virtual Memory", "Paging", "TLB"],
            "learner": {
                "academic_level": "fourth_year",
                "skill_level": "intermediate",
                "interests": ["practical", "open source"],
            },
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["topics"] == ["Virtual Memory", "Paging", "TLB"]
    assert body["recommendations"]
    returned_topics = {
        topic
        for recommendation in body["recommendations"]
        for topic in recommendation["topics"]
    }
    assert {"virtual memory", "paging"} & returned_topics


def test_recommendations_rejects_blank_topic():
    response = client.post("/api/recommendations", json={"topics": ["   "]})

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_recommendations_rejects_empty_topic_list():
    response = client.post("/api/recommendations", json={"topics": []})

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_recommendations_rejects_excessively_long_topic():
    response = client.post("/api/recommendations", json={"topics": ["x" * 201]})

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_recommendations_returns_empty_result_for_unknown_topic():
    response = client.post("/api/recommendations", json={"topics": ["Medieval Pottery"]})

    assert response.status_code == 200
    body = response.json()
    assert body["topics"] == ["Medieval Pottery"]
    assert body["recommendations"] == []
    assert body["message"] == "No relevant resources were found."
