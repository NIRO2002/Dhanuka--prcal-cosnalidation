from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://postgres:password@localhost:5432/fleetopt"
    secret_key: str = "your-secret-key-here"
    nominatim_user_agent: str = "FleetOpt/1.0"

    class Config:
        env_file = ".env"


settings = Settings()
