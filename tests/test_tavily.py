import json
import os
import urllib.error
from unittest.mock import MagicMock, patch

import pytest
from app.integrations.tavily import TavilyClient
from app.resources.models import ResourceType


@pytest.fixture
def mock_urlopen():
    with patch("urllib.request.urlopen") as mock:
        yield mock


def test_tavily_client_missing_key():
    client = TavilyClient(api_key="")
    resources = client.search_resources("Operating Systems")
    assert resources == []


def test_tavily_client_success(mock_urlopen):
    client = TavilyClient(api_key="test-key")
    
    mock_response = MagicMock()
    mock_response.read.return_value = json.dumps({
        "results": [
            {
                "title": "Operating Systems Course",
                "url": "https://coursera.org/learn/os",
                "content": "A great course on OS.",
            },
            {
                "title": "Linux Kernel Github",
                "url": "https://github.com/torvalds/linux",
                "content": "The Linux Kernel",
            }
        ]
    }).encode("utf-8")
    
    mock_response.__enter__.return_value = mock_response
    mock_urlopen.return_value = mock_response

    resources = client.search_resources("Operating Systems")
    assert len(resources) == 2
    
    # Test normalization
    assert resources[0].type == ResourceType.course
    assert resources[0].title == "Operating Systems Course"
    assert str(resources[0].url) == "https://coursera.org/learn/os"
    assert "coursera.org" in resources[0].source
    
    assert resources[1].type == ResourceType.repository
    assert resources[1].is_practical is True


def test_tavily_client_api_failure(mock_urlopen):
    client = TavilyClient(api_key="test-key")
    mock_urlopen.side_effect = urllib.error.HTTPError(
        "http://api.tavily.com", 500, "Internal Server Error", {}, None
    )
    
    resources = client.search_resources("Operating Systems")
    assert resources == []


def test_tavily_client_empty_response(mock_urlopen):
    client = TavilyClient(api_key="test-key")
    
    mock_response = MagicMock()
    mock_response.read.return_value = json.dumps({"results": []}).encode("utf-8")
    mock_response.__enter__.return_value = mock_response
    mock_urlopen.return_value = mock_response

    resources = client.search_resources("Operating Systems")
    assert resources == []
