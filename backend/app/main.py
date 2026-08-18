"""QuMail FastAPI application entrypoint."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.logging import setup_logging, get_logger
from app.db.database import init_db
from app.api import routes_health, routes_km, routes_auth, routes_email, routes_crypto

settings = get_settings()
setup_logging()
logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    logger.info("QuMail backend started (env=%s)", settings.environment)
    yield


app = FastAPI(
    title="QuMail API",
    description="Quantum-secure email client backend (SIH1523). "
    "QKD is simulated; see docs/QuMail_Complete_Project_Context.md.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(routes_health.router)
app.include_router(routes_km.router)
app.include_router(routes_auth.router)
app.include_router(routes_email.router)
app.include_router(routes_crypto.router)
