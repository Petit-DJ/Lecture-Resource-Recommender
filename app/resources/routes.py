from fastapi import APIRouter

from pydantic import BaseModel, Field
from app.resources.models import Resource
from app.integrations.tavily import TavilyClient

router = APIRouter()


class ResourceSearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=200)
    resource_type: str = Field(default="all", max_length=50)


class ResourceSearchResponse(BaseModel):
    query: str
    resources: list[Resource]


@router.post("/search", response_model=ResourceSearchResponse)
def search_resources(request: ResourceSearchRequest):
    client = TavilyClient()
    resources = client.search_resources(query=request.query, resource_type=request.resource_type)
    
    return ResourceSearchResponse(
        query=request.query,
        resources=resources
    )
