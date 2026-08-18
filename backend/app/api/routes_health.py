from fastapi import APIRouter
from app.core.config import get_settings

router = APIRouter(tags=["health"])
settings = get_settings()


@router.get("/api/health")
async def health_check() -> dict:
    return {"status": "ok", "service": settings.app_name}
