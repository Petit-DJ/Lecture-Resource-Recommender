import hashlib
import json
import logging
import os
import socket
import urllib.error
import urllib.parse
import urllib.request
from typing import Any
from urllib.parse import urlparse

from app.resources.models import Difficulty, Resource, ResourceType

logger = logging.getLogger(__name__)


class TavilyError(RuntimeError):
    pass


class TavilyConfigurationError(TavilyError):
    pass


class TavilyClient:
    def __init__(self, api_key: str | None = None, timeout_seconds: float = 10.0):
        env = _load_local_env()
        self.api_key = api_key or os.getenv("TAVILY_API_KEY") or env.get("TAVILY_API_KEY")
        self.timeout_seconds = timeout_seconds

    def search_resources(self, query: str, resource_type: str = "all", max_results: int = 5) -> list[Resource]:
        if not self.api_key:
            logger.warning("Tavily API key is missing. Skipping live search.")
            return []

        # Augment query for educational resources if appropriate
        augmented_query = query
        if resource_type == "all":
            augmented_query = f"{query} (course OR lecture OR tutorial OR github)"
        else:
            augmented_query = f"{query} {resource_type}"

        url = "https://api.tavily.com/search"
        payload = {
            "api_key": self.api_key,
            "query": augmented_query,
            "search_depth": "basic",
            "include_answer": False,
            "include_images": False,
            "include_raw_content": False,
            "max_results": max_results,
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
            logger.warning("Tavily request failed: %s", type(exc).__name__)
            return []

        results = body.get("results", [])
        resources = []
        for res in results:
            resource = self._normalize_result(res, query)
            if resource:
                resources.append(resource)

        return resources

    def _normalize_result(self, result: dict[str, Any], query: str) -> Resource | None:
        try:
            url_str = result.get("url", "")
            title = result.get("title", "")
            content = result.get("content", "")

            if not url_str or not title:
                return None

            # Attempt to extract domain for source
            parsed_url = urlparse(url_str)
            domain = parsed_url.netloc.replace("www.", "")
            source = domain if domain else "Web"

            # Deterministic type classification
            res_type = ResourceType.article
            url_lower = url_str.lower()
            title_lower = title.lower()

            if "youtube.com" in domain or "youtu.be" in domain:
                res_type = ResourceType.video
            elif "github.com" in domain or "gitlab.com" in domain:
                res_type = ResourceType.repository
            elif "arxiv.org" in domain or domain.endswith(".edu"):
                res_type = ResourceType.paper
            elif "coursera.org" in domain or "edx.org" in domain or "udemy.com" in domain:
                res_type = ResourceType.course
            elif url_lower.endswith(".pdf") or "book" in title_lower:
                res_type = ResourceType.book

            is_practical = res_type in (ResourceType.repository, ResourceType.project)
            is_open_source = res_type in (ResourceType.repository,)

            # Generate a stable ID
            url_hash = hashlib.md5(url_str.encode("utf-8")).hexdigest()[:12]
            resource_id = f"tvly-{url_hash}"

            return Resource(
                id=resource_id,
                title=title[:200] if title else "Untitled Resource",
                description=content[:1000] if content else "No description available.",
                type=res_type,
                difficulty=Difficulty.intermediate,
                topics=[query],
                url=url_str,
                source=source[:120],
                is_practical=is_practical,
                is_open_source=is_open_source,
                is_contribution_friendly=False,
            )
        except Exception as e:
            logger.warning("Failed to normalize Tavily result: %s", e)
            return None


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
