import logging

from pydantic import ValidationError

from app.integrations.gemini import GeminiClient, GeminiError, describe_gemini_exception
from app.topics.models import ExtractedTopicsResponse

logger = logging.getLogger(__name__)


class TopicExtractionError(RuntimeError):
    pass


class TopicService:
    def __init__(self, gemini: GeminiClient | None = None):
        self.gemini = gemini or GeminiClient()

    def extract_topics(self, text: str) -> ExtractedTopicsResponse:
        try:
            result = self.gemini.analyze_notes(text)
        except (GeminiError, ValidationError) as exc:
            logger.warning("Topic extraction failed: %s", describe_gemini_exception(exc))
            raise TopicExtractionError("Topic extraction failed.") from exc

        return ExtractedTopicsResponse(topics=result.topics)


topic_service = TopicService()
