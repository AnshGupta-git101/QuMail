"""Environment-based settings for QuMail backend."""
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "qumail-api"
    environment: str = "development"
    cors_origins: str = "http://localhost:5173"
    database_path: str = "./qumail.db"
    key_bank_size: int = 100
    key_size_bytes: int = 1024

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
