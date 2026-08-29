from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.recommendations.routes import router as recommendations_router
from app.topics.routes import router as topics_router

app = FastAPI(title="Lecture Resource Recommender")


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


@app.get("/health")
def health_check():
    return {"status": "ok"}
