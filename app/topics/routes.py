from fastapi import APIRouter, HTTPException, status

from app.recommendations.models import RecommendationResponse
from app.recommendations.service import recommendation_service
from app.topics.models import (
    ExtractedTopicsResponse,
    NotesExtractRequest,
    TopicSearchRequest,
)
from app.topics.service import TopicExtractionError, topic_service

router = APIRouter()


@router.post("/search", response_model=RecommendationResponse)
def search_by_topic(request: TopicSearchRequest):
    return recommendation_service.recommend(
        topics=[request.query],
        learner=request.learner,
        query=request.query,
    )


@router.post("/extract", response_model=ExtractedTopicsResponse)
def extract_topics(request: NotesExtractRequest):
    try:
        return topic_service.extract_topics(request.text)
    except TopicExtractionError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Topic extraction service is currently unavailable.",
        ) from exc
