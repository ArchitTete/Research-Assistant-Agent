import pytest
from app.core.agent import (
    create_initial_state,
    planner_node,
    query_generator_node,
    search_executor_node,
    source_filter_node,
    synthesizer_node,
    evaluator_node,
    research_agent_graph
)


def test_create_initial_state():
    state = create_initial_state(topic="Quantum Computing", depth="standard")
    assert state["topic"] == "Quantum Computing"
    assert state["depth"] == "standard"
    assert state["current_step_index"] == 0
    assert len(state["plan"]) == 0
    assert len(state["raw_sources"]) == 0


def test_planner_node():
    state = create_initial_state(topic="Artificial Intelligence", depth="quick")
    updated_state = planner_node(state)
    assert "plan" in updated_state
    assert len(updated_state["plan"]) > 0
    assert updated_state["current_step_index"] == 0


def test_full_graph_invocation():
    state = create_initial_state(topic="Autonomous Robotics 2026", depth="quick")
    final_state = research_agent_graph.invoke(state)
    assert final_state["is_complete"] is True
    assert len(final_state["final_report"]) > 100
    assert "evaluation" in final_state
    assert final_state["evaluation"]["score"] >= 0.0
