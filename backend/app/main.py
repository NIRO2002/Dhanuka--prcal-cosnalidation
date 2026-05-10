from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import router as api_router
from app.core.database import engine, metadata


def create_app() -> FastAPI:
    app = FastAPI(
        title="FleetOpt API",
        description="Industrial-grade fleet delivery optimization API",
        version="2.0.0",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(api_router, prefix="/api/v1")

    @app.on_event("startup")
    async def on_startup() -> None:
        async with engine.begin() as conn:
            await conn.run_sync(metadata.create_all)

    @app.get("/health")
    async def health_check():
        return {"status": "ok", "version": "2.0.0"}

    return app


app = create_app()
