import json
from functools import lru_cache
from pathlib import Path

from app.resources.models import Resource


class ResourceStore:
    def __init__(self, data_path: Path | None = None):
        self.data_path = data_path or Path(__file__).resolve().parents[1] / "data" / "resources.json"

    @lru_cache(maxsize=1)
    def list_resources(self) -> tuple[Resource, ...]:
        with self.data_path.open("r", encoding="utf-8") as file:
            raw_resources = json.load(file)
        return tuple(Resource.model_validate(item) for item in raw_resources)


resource_store = ResourceStore()
