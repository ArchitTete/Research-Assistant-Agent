import sys
import logging
import structlog
from typing import Dict, Any, Optional
from app.config import settings

try:
    import mlflow
    MLFLOW_AVAILABLE = True
except ImportError:
    MLFLOW_AVAILABLE = False


def configure_logger():
    """
    Configure Structlog for structured JSON logging in production and colored console in development.
    """
    logging.basicConfig(
        format="%(message)s",
        stream=sys.stdout,
        level=getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO)
    )

    processors = [
        structlog.stdlib.filter_by_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.add_log_level,
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
    ]

    if settings.ENVIRONMENT == "production":
        processors.append(structlog.processors.JSONRenderer())
    else:
        processors.append(structlog.dev.ConsoleRenderer(colors=True))

    structlog.configure(
        processors=processors,
        logger_factory=structlog.stdlib.LoggerFactory(),
        wrapper_class=structlog.stdlib.BoundLogger,
        cache_logger_on_first_use=True,
    )


configure_logger()
logger = structlog.get_logger("research_agent")


class MLflowTracker:
    """
    MLflow telemetry tracker for logging parameters, token metrics, and generated reports.
    """

    def __init__(self):
        self.enabled = False
        if MLFLOW_AVAILABLE and settings.MLFLOW_TRACKING_URI:
            try:
                mlflow.set_tracking_uri(settings.MLFLOW_TRACKING_URI)
                mlflow.set_experiment(settings.MLFLOW_EXPERIMENT_NAME)
                self.enabled = True
                logger.info("MLflow tracking enabled.", uri=settings.MLFLOW_TRACKING_URI)
            except Exception as e:
                logger.warning("Failed to initialize MLflow tracking.", error=str(e))

    def log_research_run(self, task_id: str, topic: str, depth: str, metrics: Dict[str, Any], evaluation: Optional[Dict[str, Any]] = None):
        """
        Record research metadata and evaluation metrics in MLflow.
        """
        if not self.enabled:
            return

        try:
            with mlflow.start_run(run_name=f"run_{task_id[:8]}"):
                mlflow.log_param("task_id", task_id)
                mlflow.log_param("topic", topic)
                mlflow.log_param("depth", depth)

                if metrics:
                    mlflow.log_metric("total_tokens", metrics.get("total_tokens", 0))
                    mlflow.log_metric("prompt_tokens", metrics.get("prompt_tokens", 0))
                    mlflow.log_metric("completion_tokens", metrics.get("completion_tokens", 0))
                    mlflow.log_metric("estimated_cost_usd", metrics.get("estimated_cost_usd", 0.0))
                    mlflow.log_metric("total_latency_seconds", metrics.get("total_latency_seconds", 0.0))
                    mlflow.log_metric("sources_retrieved_count", metrics.get("sources_retrieved_count", 0))

                if evaluation:
                    mlflow.log_metric("quality_score", evaluation.get("score", 0.0))
                    mlflow.log_param("is_approved", evaluation.get("is_approved", False))

                logger.info("Successfully logged metrics to MLflow.", task_id=task_id)
        except Exception as e:
            logger.error("Error logging run to MLflow.", error=str(e))


mlflow_tracker = MLflowTracker()
