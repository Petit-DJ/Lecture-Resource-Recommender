from pydantic import BaseModel, Field, HttpUrl, field_validator
from pydantic_core import PydanticCustomError

from app.learner.models import LearnerProfile
from app.resources.models import Difficulty, ResourceType


class RecommendationRequest(BaseModel):
    topics: list[str] = Field(min_length=1)
    learner: LearnerProfile | None = None

    @field_validator("topics")
    @classmethod
    def validate_topics(cls, topics: list[str]) -> list[str]:
        cleaned = []
        for topic in topics:
            normalized = topic.strip()
            if not normalized:
                raise PydanticCustomError("empty_topic", "Topics must not contain blank values.")
            if len(normalized) > 200:
                raise PydanticCustomError("topic_too_long", "Each topic must be 200 characters or fewer.")
            cleaned.append(normalized)
        return cleaned


class RecommendationItem(BaseModel):
    id: str
    title: str
    description: str
    url: HttpUrl
    type: ResourceType
    difficulty: Difficulty
    topics: list[str]
    source: str
    score: float = Field(ge=0, le=1)
    why_recommended: str
    is_practical: bool
    is_open_source: bool
    is_contribution_friendly: bool


class RecommendationResponse(BaseModel):
    query: str | None = None
    topics: list[str]
    recommendations: list[RecommendationItem]
    message: str | None = None
