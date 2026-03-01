from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "HVAC Portal"
    DEBUG: bool = True

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./hvac_portal.db"

    # Ollama (LLM local)
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "mistral"

    # Samoa CRM API
    SAMOA_API_BASE_URL: str = "https://votre-instance.samoa.fr/api"
    SAMOA_API_KEY: str = ""
    SAMOA_API_SECRET: str = ""

    # CORS
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:5173"]

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
