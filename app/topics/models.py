from pydantic import BaseModel, Field, field_validator
from pydantic_core import PydanticCustomError

from app.learner.models import LearnerProfile


class TopicSearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=200)
    learner: LearnerProfile | None = None

    @field_validator("query")
    @classmethod
    def trim_query(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise PydanticCustomError("empty_topic", "Topic query must not be empty.")
        return normalized


class NotesExtractRequest(BaseModel):
    text: str = Field(min_length=1, max_length=500000)

    @field_validator("text")
    @classmethod
    def trim_text(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise PydanticCustomError("empty_notes", "Lecture notes text must not be empty.")
        return normalized


class ExtractedTopicsResponse(BaseModel):
    topics: list[str]
