import os
import sys
import time
import json
import requests
import streamlit as st

# Add project root and backend directory to path for clean import resolution
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend')))

try:
    from backend.app.core.agent import research_agent_graph, create_initial_state  # type: ignore
    LOCAL_AGENT_AVAILABLE = True
except ImportError:
    try:
        from app.core.agent import research_agent_graph, create_initial_state  # type: ignore
        LOCAL_AGENT_AVAILABLE = True
    except ImportError:
        LOCAL_AGENT_AVAILABLE = False

BACKEND_API_URL = os.environ.get("BACKEND_API_URL", "http://127.0.0.1:8888")

st.set_page_config(
    page_title="AI Research Assistant Agent",
    page_icon="🧠",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom Styling
st.markdown("""
<style>
    .main-header {
        font-size: 2.2rem;
        font-weight: 800;
        background: linear-gradient(135deg, #6366f1 0%, #06b6d4 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin-bottom: 0.5rem;
    }
    .metric-card {
        background-color: #1e293b;
        padding: 1rem;
        border-radius: 0.75rem;
        border: 1px solid #334155;
    }
</style>
""", unsafe_allow_html=True)

# Title & Sidebar
st.markdown('<div class="main-header">🧠 Multi-Step AI Research Assistant Agent</div>', unsafe_allow_html=True)


with st.sidebar:
    st.header("⚙️ Configuration & Telemetry")
    execution_mode = st.radio("Execution Backend", ["Direct Agent Core (In-Process)", "FastAPI REST Server"])
    
    st.divider()
    st.markdown("### 🔑 API Key Status")
    openai_key_set = bool(os.environ.get("OPENAI_API_KEY"))
    tavily_key_set = bool(os.environ.get("TAVILY_API_KEY"))

    st.write(f"OpenAI Key: {'✅ Active' if openai_key_set else '⚠️ Using Fallback'}")
    st.write(f"Tavily Key: {'✅ Active' if tavily_key_set else '⚠️ Using Mock Search'}")
    
    st.divider()
    st.info("💡 **Tip**: Change depth in research form to adjust steps (Quick: 2 steps, Deep: 4-5 steps).")

# Main Tabs
tab_research, tab_sources, tab_telemetry, tab_arch = st.tabs([
    "🔬 Research Agent",
    "🌐 Source Inspector",
    "📊 MLOps & Telemetry",
    "🏗️ System Architecture"
])

# Shared State Initialization
if "agent_state" not in st.session_state:
    st.session_state["agent_state"] = None

with tab_research:
    col_input, col_depth = st.columns([3, 1])
    with col_input:
        topic = st.text_input("Research Topic / Query", value="Quantum Computing Benchmarks 2026", help="Enter any technical question, domain analysis, or market research topic.")
    with col_depth:
        depth = st.selectbox("Research Depth", ["quick", "standard", "deep"], index=1)

    start_btn = st.button("🚀 Start Multi-Step Research", type="primary", use_container_width=True)

    if start_btn and topic:
        st.session_state["agent_state"] = None
        progress_bar = st.progress(0, text="Initializing state machine...")
        status_box = st.empty()
        log_box = st.expander("📜 Live Execution Logs", expanded=True)

        if "Direct Agent Core" in execution_mode and LOCAL_AGENT_AVAILABLE:
            initial_state = create_initial_state(topic=topic, depth=depth)
            status_box.info("Executing LangGraph State Machine...")
            
            # Stream execution
            step_count = 0
            for event in research_agent_graph.stream(initial_state):
                for node_name, state_update in event.items():
                    step_count += 1
                    progress_bar.progress(min(1.0, step_count * 0.2), text=f"Active Node: {node_name}")
                    log_box.write(f"**[{node_name}]** {state_update.get('status_message', '')}")
                    initial_state.update(state_update)

            st.session_state["agent_state"] = initial_state
            progress_bar.progress(1.0, text="Execution Complete!")
            status_box.success("Research completed successfully!")

        else:
            # Call REST API
            try:
                res = requests.post(f"{BACKEND_API_URL}/api/v1/research", json={"topic": topic, "depth": depth}, timeout=10)
                if res.status_code == 200:
                    task_id = res.json()["task_id"]
                    status_box.info(f"Task submitted to FastAPI backend (Task ID: {task_id}). Polling...")

                    for _ in range(30):
                        time.sleep(1.5)
                        poll_res = requests.get(f"{BACKEND_API_URL}/api/v1/research/{task_id}")
                        if poll_res.status_code == 200:
                            data = poll_res.json()
                            if data.get("is_complete"):
                                st.session_state["agent_state"] = data
                                progress_bar.progress(1.0, text="Execution Complete!")
                                status_box.success("Research completed successfully!")
                                break
                else:
                    st.error(f"API Error: {res.text}")
            except Exception as e:
                st.error(f"Failed to communicate with FastAPI backend at {BACKEND_API_URL}: {e}")

    # Render Report if Available
    if st.session_state["agent_state"] and st.session_state["agent_state"].get("final_report"):
        state = st.session_state["agent_state"]
        st.divider()
        st.subheader("📄 Synthesized Markdown Report")
        
        # Download button
        st.download_button(
            label="📥 Download Markdown Report",
            data=state["final_report"],
            file_name=f"Research_Report_{topic.replace(' ', '_')}.md",
            mime="text/markdown"
        )
        
        st.markdown(state["final_report"])

with tab_sources:
    if st.session_state["agent_state"] and st.session_state["agent_state"].get("raw_sources"):
        sources = st.session_state["agent_state"]["raw_sources"]
        st.subheader(f"Retrieved Sources ({len(sources)})")
        for src in sources:
            with st.container():
                st.markdown(f"#### [{src.get('title', 'Source')}]({src.get('url', '#')})")
                st.write(src.get("snippet", ""))
                st.caption(f"Relevance Score: {src.get('score', 1.0)} | Step: {src.get('step_id', 1)}")
                st.divider()
    else:
        st.info("No sources loaded. Run a research query first.")

with tab_telemetry:
    if st.session_state["agent_state"] and st.session_state["agent_state"].get("metrics"):
        metrics = st.session_state["agent_state"]["metrics"]
        eval_data = st.session_state["agent_state"].get("evaluation", {})

        m1, m2, m3, m4 = st.columns(4)
        m1.metric("Total Tokens", metrics.get("total_tokens", 0))
        m2.metric("Prompt / Completion", f"{metrics.get('prompt_tokens', 0)} / {metrics.get('completion_tokens', 0)}")
        m3.metric("Estimated Cost (USD)", f"${metrics.get('estimated_cost_usd', 0.0):.4f}")
        m4.metric("Quality Score", f"{(eval_data.get('score', 0.8) * 100):.0f}%")

        if eval_data.get("feedback"):
            st.info(f"**Evaluator Critique**: {eval_data['feedback']}")
    else:
        st.info("No telemetry metrics available yet.")

with tab_arch:
    st.subheader("🏗️ System Architecture & Workflow Diagram")
    st.markdown("""
    ```
    ┌────────────────┐      ┌─────────────────────────┐      ┌─────────────────────────┐
    │  User Query    │ ───► │  Planner Node (GPT-4o)  │ ───► │ Query Generator (4o-mini)│
    └────────────────┘      └─────────────────────────┘      └─────────────────────────┘
                                                                          │
    ┌────────────────┐      ┌─────────────────────────┐                   ▼
    │ Markdown Report│ ◄─── │ Synthesizer Node(GPT-4o)│ ◄─── ┌─────────────────────────┐
    └────────────────┘      └─────────────────────────┘      │ Tavily Search Executor  │
            │                            ▲                   └─────────────────────────┘
            ▼                            │                                │
    ┌────────────────┐      ┌─────────────────────────┐                   ▼
    │ Evaluator Node │ ───► │ Source Distiller Node   │ ◄─────────────────┘
    └────────────────┘      └─────────────────────────┘
    ```
    """)
