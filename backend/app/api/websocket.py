import json
import time
import asyncio
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.core.agent import research_agent_graph, create_initial_state
from app.api.routes import TASK_STORE
from app.mlops.logger import mlflow_tracker

logger = logging.getLogger("research_agent.ws")

ws_router = APIRouter()


@ws_router.websocket("/api/v1/ws/research")
async def websocket_research_stream(websocket: WebSocket):
    """
    WebSocket endpoint streaming agent graph execution steps, state updates, and telemetry to clients in real-time.
    """
    await websocket.accept()
    logger.info("WebSocket connection established with client.")

    try:
        data = await websocket.receive_text()
        request_json = json.loads(data)
        topic = request_json.get("topic", "")
        depth = request_json.get("depth", "standard")
        task_id = request_json.get("task_id", "")

        if not topic:
            await websocket.send_json({
                "type": "error",
                "message": "Missing 'topic' in request JSON payload."
            })
            await websocket.close()
            return

        initial_state = create_initial_state(topic=topic, depth=depth, task_id=task_id)
        task_id = initial_state["task_id"]
        TASK_STORE[task_id] = initial_state

        # Notify start
        await websocket.send_json({
            "type": "start",
            "task_id": task_id,
            "topic": topic,
            "depth": depth,
            "timestamp": time.time()
        })

        start_time = time.time()

        # Stream LangGraph execution node by node
        current_state = initial_state
        async for event in research_agent_graph.astream(initial_state):
            for node_name, state_update in event.items():
                # Merge update into current state
                current_state.update(state_update)
                TASK_STORE[task_id] = current_state

                # Send WebSocket state frame
                await websocket.send_json({
                    "type": "node_update",
                    "node": node_name,
                    "task_id": task_id,
                    "status_message": current_state.get("status_message", ""),
                    "current_step_index": current_state.get("current_step_index", 0),
                    "plan": current_state.get("plan", []),
                    "raw_sources": current_state.get("raw_sources", []),
                    "processed_notes": current_state.get("processed_notes", []),
                    "logs": current_state.get("logs", []),
                    "metrics": current_state.get("metrics", {}),
                    "final_report": current_state.get("final_report", ""),
                    "evaluation": current_state.get("evaluation", {}),
                    "is_complete": current_state.get("is_complete", False)
                })

                # Small non-blocking sleep for UI animation pacing
                await asyncio.sleep(0.2)

        elapsed = round(time.time() - start_time, 2)
        current_state["metrics"]["total_latency_seconds"] = elapsed
        current_state["is_complete"] = True
        TASK_STORE[task_id] = current_state

        # Log MLflow telemetry
        mlflow_tracker.log_research_run(
            task_id=task_id,
            topic=topic,
            depth=depth,
            metrics=current_state.get("metrics", {}),
            evaluation=current_state.get("evaluation", {})
        )

        # Final complete message
        await websocket.send_json({
            "type": "complete",
            "task_id": task_id,
            "elapsed_seconds": elapsed,
            "final_report": current_state.get("final_report", ""),
            "evaluation": current_state.get("evaluation", {}),
            "metrics": current_state.get("metrics", {}),
            "sources_count": len(current_state.get("raw_sources", []))
        })

    except WebSocketDisconnect:
        logger.info("Client disconnected from WebSocket stream.")
    except Exception as e:
        logger.error(f"WebSocket execution error: {e}", exc_info=True)
        try:
            await websocket.send_json({
                "type": "error",
                "message": f"Execution error: {str(e)}"
            })
        except Exception:
            pass
