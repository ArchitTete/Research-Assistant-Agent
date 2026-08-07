import time
from typing import List, Dict, Any, Optional
from typing_extensions import TypedDict
from pydantic import BaseModel, Field


class ResearchPlanStep(BaseModel):
    step_id: int = Field(..., description="Step sequence index starting from 1")
    title: str = Field(..., description="Short descriptive sub-topic title")
    description: str = Field(..., description="Details on what aspects to research")


class ResearchPlan(BaseModel):
    topic: str = Field(..., description="Main research objective or question")
    steps: List[ResearchPlanStep] = Field(..., description="List of sequential research sub-steps")


class SearchResultItem(BaseModel):
    title: str
    url: str
    snippet: str
    score: float = 1.0
    step_id: int = 1


class EvaluationResult(BaseModel):
    is_approved: bool = Field(..., description="True if report meets production standards")
    score: float = Field(..., description="Quality score between 0.0 and 1.0")
    feedback: str = Field(..., description="Actionable critique or improvement notes")
    missing_aspects: List[str] = Field(default_factory=list, description="List of unaddressed subtopics")


class TelemetryMetrics(BaseModel):
    total_tokens: int = 0
    prompt_tokens: int = 0
    completion_tokens: int = 0
    estimated_cost_usd: float = 0.0
    total_latency_seconds: float = 0.0
    sources_retrieved_count: int = 0


class ResearchState(TypedDict):
    """
    State object passed between LangGraph nodes.
    """
    task_id: str
    topic: str
    depth: str
    plan: List[Dict[str, Any]]
    current_step_index: int
    search_queries: List[str]
    raw_sources: List[Dict[str, Any]]
    processed_notes: List[Dict[str, Any]]
    final_report: str
    evaluation: Dict[str, Any]
    revision_count: int
    is_complete: bool
    status_message: str
    logs: List[str]
    metrics: Dict[str, Any]
    created_at: float
