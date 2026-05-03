from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Africa Language AI Evaluator"
    app_env: str = "development"
    database_url: str

    openai_api_key: str | None = None
    ai_evaluation_enabled: bool = False
    openai_model: str = "gpt-4.1-mini"

    hf_api_key: str | None = None
    ai_provider: str = "rule"

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()