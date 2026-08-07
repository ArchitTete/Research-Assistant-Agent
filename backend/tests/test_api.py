import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_check_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "version" in data


def test_submit_research_endpoint():
    payload = {
        "topic": "Generative AI in Drug Discovery",
        "depth": "quick"
    }
    response = client.post("/api/v1/research", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "task_id" in data
    assert data["status"] == "processing"
    assert data["topic"] == payload["topic"]


def test_get_invalid_task_id():
    response = client.get("/api/v1/research/non_existent_task_id_12345")
    assert response.status_code == 404
