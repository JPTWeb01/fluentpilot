from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from src.core.config import get_settings
from src.core.logging import configure_logging
from src.core.rate_limit import limiter
from src.modules.accent.router import router as accent_router
from src.modules.auth.router import router as auth_router
from src.modules.drills.router import router as drills_router
from src.modules.grammar.router import router as grammar_router
from src.modules.progress.router import router as progress_router
from src.modules.pronunciation.router import router as pronunciation_router
from src.modules.usage.router import router as usage_router
from src.modules.vocabulary.router import router as vocabulary_router
from src.modules.voice.router import router as voice_router
from src.modules.words.router import router as words_router
from src.modules.writing.router import router as writing_router

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    configure_logging()
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="FluentPilot API", version="0.1.0", lifespan=lifespan)

    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(auth_router, prefix="/api/v1")
    app.include_router(voice_router, prefix="/api/v1")
    app.include_router(grammar_router, prefix="/api/v1")
    app.include_router(vocabulary_router, prefix="/api/v1")
    app.include_router(pronunciation_router, prefix="/api/v1")
    app.include_router(accent_router, prefix="/api/v1")
    app.include_router(usage_router, prefix="/api/v1")
    app.include_router(drills_router, prefix="/api/v1")
    app.include_router(words_router, prefix="/api/v1")
    app.include_router(progress_router, prefix="/api/v1")
    app.include_router(writing_router, prefix="/api/v1")

    @app.get("/health", tags=["health"])
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
