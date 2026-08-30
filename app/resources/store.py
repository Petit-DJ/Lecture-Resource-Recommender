import json
import logging
from functools import lru_cache
from pathlib import Path

from pydantic import ValidationError

from app.resources.models import Resource

logger = logging.getLogger(__name__)


class ResourceStore:
    def __init__(self, data_path: Path | None = None):
        if data_path:
            self.data_paths = [data_path]
        else:
            base_dir = Path(__file__).resolve().parents[1] / "data"
            self.data_paths = [
                base_dir / "resources.json",
                base_dir / "resources2.json"
            ]

    @lru_cache(maxsize=1)
    def list_resources(self) -> tuple[Resource, ...]:
        resources = []
        for path in self.data_paths:
            if path.exists():
                with path.open("r", encoding="utf-8") as file:
                    raw_resources = json.load(file)
                for item in raw_resources:
                    try:
                        resources.append(Resource.model_validate(item))
                    except ValidationError as exc:
                        logger.warning("Skipping invalid resource in %s: %s", path, exc.errors())
        return tuple(resources)


resource_store = ResourceStore()
