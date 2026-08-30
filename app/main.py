from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from app.recommendations.routes import router as recommendations_router
from app.topics.routes import router as topics_router
from app.resources.routes import router as resources_router

app = FastAPI(title="Lecture Resource Recommender")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:8080", "http://127.0.0.1:8080"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Request validation failed.",
                "details": exc.errors(),
            }
        },
    )


app.include_router(recommendations_router, prefix="/api/recommendations", tags=["recommendations"])
app.include_router(topics_router, prefix="/api/topics", tags=["topics"])
app.include_router(resources_router, prefix="/api/resources", tags=["resources"])


@app.get("/health")
def health_check():
    return {"status": "ok"}

