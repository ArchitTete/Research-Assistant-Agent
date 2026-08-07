import time
import uuid
import logging
from typing import Dict, Any, Optional
from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel, Field

from app.config import settings
from app.core.agent import research_agent_graph, create_initial_state
from app.mlops.logger import mlflow_tracker

logger = logging.getLogger("research_agent.api")

router = APIRouter()

# In-memory store for active research tasks (can be swapped for Redis in cluster setup)
TASK_STORE: Dict[str, Dict[str, Any]] = {}


class ResearchRequest(BaseModel):
    topic: str = Field(..., min_length=3, max_length=500, description="The research question or topic")
    depth: str = Field(default="standard", description="Research depth level: 'quick', 'standard', or 'deep'")


class ResearchResponse(BaseModel):
    task_id: str
    status: str
    topic: str
    depth: str
    created_at: float
    message: str


def run_research_task_bg(task_id: str, topic: str, depth: str):
    """Background task handler for async research execution."""
    logger.info(f"Starting background research execution for task: {task_id}")
    initial_state = create_initial_state(topic=topic, depth=depth, task_id=task_id)
    TASK_STORE[task_id] = initial_state

    start_time = time.time()
    try:
        final_state = research_agent_graph.invoke(initial_state)
        elapsed = round(time.time() - start_time, 2)
        
        final_state["metrics"]["total_latency_seconds"] = elapsed
        final_state["status_message"] = f"Task completed successfully in {elapsed}s."
        TASK_STORE[task_id] = final_state

        # Log MLflow telemetry
        mlflow_tracker.log_research_run(
            task_id=task_id,
            topic=topic,
            depth=depth,
            metrics=final_state.get("metrics", {}),
            evaluation=final_state.get("evaluation", {})
        )
        logger.info(f"Task {task_id} completed successfully in {elapsed}s.")
    except Exception as e:
        logger.error(f"Error during execution of task {task_id}: {e}", exc_info=True)
        TASK_STORE[task_id]["status_message"] = f"Failed with error: {str(e)}"
        TASK_STORE[task_id]["is_complete"] = True


@router.get("/health", summary="Service Health Check")
def health_check():
    """Health check endpoint confirming API status, configurations, and tools."""
    return {
        "status": "healthy",
        "app_name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "openai_configured": bool(settings.OPENAI_API_KEY and settings.OPENAI_API_KEY != "your_openai_api_key_here"),
        "tavily_configured": bool(settings.TAVILY_API_KEY and settings.TAVILY_API_KEY != "your_tavily_api_key_here"),
        "timestamp": time.time()
    }


@router.post("/api/v1/research", response_model=ResearchResponse, summary="Submit Research Task")
def submit_research(request: ResearchRequest, background_tasks: BackgroundTasks):
    """
    Submit a research request to be executed asynchronously by the LangGraph agent.
    """
    task_id = str(uuid.uuid4())
    logger.info(f"Received research request: '{request.topic}' (depth: {request.depth}) -> task_id: {task_id}")

    # Register background execution task
    background_tasks.add_task(run_research_task_bg, task_id, request.topic, request.depth)

    # Return immediate tracking response
    return ResearchResponse(
        task_id=task_id,
        status="processing",
        topic=request.topic,
        depth=request.depth,
        created_at=time.time(),
        message="Research task initiated. Use WebSocket or GET /api/v1/research/{task_id} to track progress."
    )


@router.get("/api/v1/research/{task_id}", summary="Get Research Task Results")
def get_research_status(task_id: str):
    """
    Retrieve full state, report, sources, and telemetry metrics for a given task ID.
    """
    if task_id not in TASK_STORE:
        raise HTTPException(status_code=404, detail=f"Research task with ID '{task_id}' not found.")
    
    return TASK_STORE[task_id]
