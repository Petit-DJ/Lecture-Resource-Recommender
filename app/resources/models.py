from enum import StrEnum

from pydantic import BaseModel, Field, HttpUrl, field_validator


class ResourceType(StrEnum):
    article = "article"
    book = "book"
    course = "course"
    notes = "notes"
    paper = "paper"
    project = "project"
    repository = "repository"
    video = "video"


class Difficulty(StrEnum):
    beginner = "beginner"
    intermediate = "intermediate"
    advanced = "advanced"


class Resource(BaseModel):
    id: str = Field(min_length=1, max_length=80)
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=1000)
    type: ResourceType
    difficulty: Difficulty
    topics: list[str] = Field(min_length=1)
    url: HttpUrl
    source: str = Field(min_length=1, max_length=120)
    academic_levels: list[str] = Field(default_factory=list)
    is_practical: bool = False
    is_open_source: bool = False
    is_contribution_friendly: bool = False

    @field_validator("topics", "academic_levels")
    @classmethod
    def trim_values(cls, values: list[str]) -> list[str]:
        cleaned = []
        seen = set()
        for value in values:
            normalized = value.strip()
            key = normalized.casefold()
            if normalized and key not in seen:
                cleaned.append(normalized)
                seen.add(key)
        return cleaned
    