import os
import json
from typing import List, Any, Union
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application Settings configured via environment variables.
    """
    APP_NAME: str = "Research Assistant Agent API"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = False
    
    # API Keys
    OPENAI_API_KEY: str = ""
    TAVILY_API_KEY: str = ""
    
    # LLM Model Selections
    OPENAI_MODEL_PLANNER: str = "gpt-4o"
    OPENAI_MODEL_SEARCH: str = "gpt-4o-mini"
    OPENAI_MODEL_SYNTHESIZER: str = "gpt-4o"
    OPENAI_MODEL_EVALUATOR: str = "gpt-4o"
    
    # Agent Execution Controls
    MAX_RESEARCH_STEPS: int = 5
    MAX_REVISION_CYCLES: int = 2
    SEARCH_RESULTS_PER_STEP: int = 4
    
    # Backend & CORS Settings
    HOST: str = "127.0.0.1"
    PORT: int = 8888
    ALLOWED_ORIGINS: Union[List[str], str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8501",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:8501"
    ]

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Any) -> List[str]:
        if isinstance(v, str):
            if v.startswith("[") and v.endswith("]"):
                try:
                    return json.loads(v)
                except Exception:
                    pass
            return [i.strip() for i in v.split(",") if i.strip()]
        elif isinstance(v, list):
            return v
        return [
            "http://localhost:3000",
            "http://localhost:5173",
            "http://localhost:8501",
            "http://127.0.0.1:3000"
        ]
    
    # Telemetry & MLOps Configuration
    LANGCHAIN_TRACING_V2: str = "false"
    LANGCHAIN_API_KEY: str = ""
    LANGCHAIN_PROJECT: str = "research-assistant-agent"
    
    MLFLOW_TRACKING_URI: str = ""
    MLFLOW_EXPERIMENT_NAME: str = "Research_Assistant_Agent"
    
    LOG_LEVEL: str = "INFO"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    def setup_environment(self) -> None:
        """Propagate environment variables for LangChain / LangSmith tracing."""
        if self.LANGCHAIN_TRACING_V2.lower() == "true":
            os.environ["LANGCHAIN_TRACING_V2"] = "true"
            if self.LANGCHAIN_API_KEY:
                os.environ["LANGCHAIN_API_KEY"] = self.LANGCHAIN_API_KEY
            if self.LANGCHAIN_PROJECT:
                os.environ["LANGCHAIN_PROJECT"] = self.LANGCHAIN_PROJECT


settings = Settings()
settings.setup_environment()
