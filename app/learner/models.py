from enum import StrEnum

from pydantic import BaseModel, Field, field_validator


class AcademicLevel(StrEnum):
    school = "school"
    first_year = "first_year"
    second_year = "second_year"
    third_year = "third_year"
    fourth_year = "fourth_year"
    graduate = "graduate"
    professional = "professional"


class SkillLevel(StrEnum):
    beginner = "beginner"
    intermediate = "intermediate"
    advanced = "advanced"


class LearnerProfile(BaseModel):
    academic_level: AcademicLevel | None = None
    skill_level: SkillLevel | None = None
    interests: list[str] = Field(default_factory=list, max_length=20)

    @field_validator("interests", mode="before")
    @classmethod
    def normalize_interests(cls, value):
        if value is None:
            return []
        return value

    @field_validator("interests")
    @classmethod
    def trim_interests(cls, interests: list[str]) -> list[str]:
        cleaned = []
        seen = set()
        for interest in interests:
            normalized = interest.strip()
            key = normalized.casefold()
            if normalized and key not in seen:
                cleaned.append(normalized)
                seen.add(key)
        return cleaned
