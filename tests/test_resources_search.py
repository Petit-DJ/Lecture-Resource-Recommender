from unittest.mock import patch
from fastapi.testclient import TestClient

from app.main import app
from app.resources.models import Resource, ResourceType, Difficulty

client = TestClient(app)


def test_resources_search_endpoint():
    mock_resource = Resource(
        id="tvly-12345",
        title="Test Resource",
        description="A great test resource.",
        type=ResourceType.article,
        difficulty=Difficulty.intermediate,
        topics=["Test"],
        url="https://example.com/test",
        source="example.com",
    )
    
    with patch("app.resources.routes.TavilyClient.search_resources") as mock_search:
        mock_search.return_value = [mock_resource]
        
        response = client.post(
            "/api/resources/search",
            json={"query": "Test", "resource_type": "all"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["query"] == "Test"
        assert len(data["resources"]) == 1
        assert data["resources"][0]["title"] == "Test Resource"
