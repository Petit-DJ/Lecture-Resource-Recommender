from fastapi import APIRouter

from app.recommendations.models import RecommendationRequest, RecommendationResponse
from app.recommendations.service import recommendation_service

router = APIRouter()


@router.post("", response_model=RecommendationResponse, response_model_exclude_none=True)
def recommend_resources(request: RecommendationRequest):
    return recommendation_service.recommend(
        topics=request.topics,
        learner=request.learner,
    )
