import React, { useState, useRef } from 'react';
import { 
  MessageSquare, 
  FlaskConical, 
  Globe, 
  BarChart3, 
  Cpu, 
  AlertCircle, 
  Settings, 
  Key, 
  Lightbulb, 
  Layers,
  FileText
} from 'lucide-react';

import ResearchForm from './components/ResearchForm';
import ExecutionGraph from './components/ExecutionGraph';
import SourceCards from './components/SourceCards';
import ReportViewer from './components/ReportViewer';
import MLOpsTelemetry from './components/MLOpsTelemetry';
import SystemArchitecture from './components/SystemArchitecture';

export default function App() {
  const [activeTab, setActiveTab] = useState('research'); // 'research', 'sources', 'telemetry', 'architecture'
  const [executionBackend, setExecutionBackend] = useState('direct'); // 'direct' or 'rest'
  const [isLoading, setIsLoading] = useState(false);
  const [activeTopic, setActiveTopic] = useState('');
  
  // Agent State
  const [currentNode, setCurrentNode] = useState(null);
  const [plan, setPlan] = useState([]);
  const [rawSources, setRawSources] = useState([]);
  const [processedNotes, setProcessedNotes] = useState([]);
  const [logs, setLogs] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [finalReport, setFinalReport] = useState('');
  const [evaluation, setEvaluation] = useState({});
  const [statusMessage, setStatusMessage] = useState('Ready for research request.');
  const [errorMsg, setErrorMsg] = useState(null);

  const wsRef = useRef(null);

  const resetState = () => {
    setCurrentNode(null);
    setPlan([]);
    setRawSources([]);
    setProcessedNotes([]);
    setLogs([]);
    setMetrics({});
    setFinalReport('');
    setEvaluation({});
    setStatusMessage('Initiating agent pipeline...');
    setErrorMsg(null);
  };

  const handleStartResearch = ({ topic, depth }) => {
    setActiveTopic(topic);
    setIsLoading(true);
    resetState();

    // Setup WebSocket connection to FastAPI backend
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsHost = window.location.hostname || '127.0.0.1';
    const wsUrl = `${wsProtocol}//${wsHost}:8888/api/v1/ws/research`;

    try {
      if (wsRef.current) {
        wsRef.current.close();
      }

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({ topic, depth }));
        setLogs((prev) => [...prev, `[System] WebSocket connected. Submitting research query: '${topic}'`]);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'start') {
            setStatusMessage(`Started research task: ${data.task_id}`);
          } else if (data.type === 'node_update') {
            setCurrentNode(data.node);
            if (data.status_message) setStatusMessage(data.status_message);
            if (data.plan) setPlan(data.plan);
            if (data.raw_sources) setRawSources(data.raw_sources);
            if (data.processed_notes) setProcessedNotes(data.processed_notes);
            if (data.logs) setLogs(data.logs);
            if (data.metrics) setMetrics(data.metrics);
            if (data.final_report) setFinalReport(data.final_report);
            if (data.evaluation) setEvaluation(data.evaluation);
          } else if (data.type === 'complete') {
            setIsLoading(false);
            setCurrentNode('evaluator');
            setStatusMessage(`Completed multi-step research.`);
            if (data.final_report) setFinalReport(data.final_report);
            if (data.evaluation) setEvaluation(data.evaluation);
            if (data.metrics) setMetrics(data.metrics);
          } else if (data.type === 'error') {
            setIsLoading(false);
            setErrorMsg(data.message);
            setLogs((prev) => [...prev, `[Error] ${data.message}`]);
          }
        } catch (e) {
          console.error("Error parsing WS message:", e);
        }
      };

      ws.onerror = () => {
        triggerRestFallback(topic, depth);
      };

      ws.onclose = () => {
        setIsLoading(false);
      };

    } catch (err) {
      triggerRestFallback(topic, depth);
    }
  };

  const triggerRestFallback = async (topic, depth) => {
    setLogs((prev) => [...prev, `[System] Connecting via REST API fallback...`]);
    try {
      const res = await fetch('http://127.0.0.1:8888/api/v1/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, depth })
      });
      const data = await res.json();
      if (res.ok) {
        pollTaskStatus(data.task_id);
      } else {
        setIsLoading(false);
        setErrorMsg(data.detail || 'Failed to submit research request.');
      }
    } catch (e) {
      setIsLoading(false);
      setErrorMsg('Could not connect to backend service at http://127.0.0.1:8888.');
    }
  };

  const pollTaskStatus = async (taskId) => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8888/api/v1/research/${taskId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.plan) setPlan(data.plan);
          if (data.raw_sources) setRawSources(data.raw_sources);
          if (data.logs) setLogs(data.logs);
          if (data.metrics) setMetrics(data.metrics);
          if (data.final_report) setFinalReport(data.final_report);
          if (data.evaluation) setEvaluation(data.evaluation);

          if (data.is_complete) {
            clearInterval(interval);
            setIsLoading(false);
            setCurrentNode('evaluator');
            setStatusMessage('Task completed via REST server.');
          }
        }
      } catch (e) {
        clearInterval(interval);
        setIsLoading(false);
      }
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#0e1117] text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="border-b border-slate-800/80 bg-[#161b22] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono">Streamlit App Replica</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <a href="http://127.0.0.1:8888/docs" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
            Deploy ↗
          </a>
        </div>
      </header>

      {/* Main Layout Grid (Sidebar + Body) */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Left Sidebar */}
        <aside className="w-full md:w-72 bg-[#161b22] border-r border-slate-800/80 p-5 space-y-6 flex-shrink-0">
          <div>
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 mb-3">
              <Settings className="w-4 h-4 text-slate-400" />
              Configuration & Telemetry
            </h3>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Execution Backend</label>
              <div className="space-y-1.5 text-xs text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-800/50">
                  <input 
                    type="radio" 
                    name="backend" 
                    checked={executionBackend === 'direct'} 
                    onChange={() => setExecutionBackend('direct')} 
                    className="accent-indigo-500"
                  />
                  <span>Direct Agent Core (In-Process)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-800/50">
                  <input 
                    type="radio" 
                    name="backend" 
                    checked={executionBackend === 'rest'} 
                    onChange={() => setExecutionBackend('rest')} 
                    className="accent-indigo-500"
                  />
                  <span>FastAPI REST Server</span>
                </label>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800/80 pt-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Key className="w-3.5 h-3.5 text-amber-400" />
              API Key Status
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>OpenAI Key:</span>
                <span className="text-amber-400 font-medium">⚠️ Using Fallback</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Tavily Key:</span>
                <span className="text-amber-400 font-medium">⚠️ Using Mock Search</span>
              </div>
            </div>
          </div>

          {/* Tip Box */}
          <div className="bg-[#1e293b]/60 p-4 rounded-xl border border-indigo-500/20 text-xs space-y-1.5">
            <div className="font-semibold text-indigo-300 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              Tip
            </div>
            <p className="text-slate-400 leading-relaxed">
              Change depth in research form to adjust steps (Quick: 2 steps, Deep: 4-5 steps).
            </p>
          </div>
        </aside>

        {/* Main Content Pane */}
        <main className="flex-1 p-6 max-w-6xl w-full mx-auto space-y-6">
          {/* Main Title Header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 flex-shrink-0">
              <MessageSquare className="w-6 h-6 fill-current" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
              Multi-Step AI Research Assistant Agent
            </h1>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-800 text-sm font-medium gap-6">
            {[
              { id: 'research', label: '🔬 Research Agent' },
              { id: 'sources', label: '🌐 Source Inspector', count: rawSources.length },
              { id: 'telemetry', label: '📊 MLOps & Telemetry' },
              { id: 'architecture', label: '📑 System Architecture' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 px-1 border-b-2 font-semibold transition-colors flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'border-rose-500 text-rose-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full text-xs font-mono">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-4 bg-rose-950/80 border border-rose-800 rounded-xl flex items-center gap-3 text-rose-200 text-sm">
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
              <div className="flex-1">{errorMsg}</div>
              <button onClick={() => setErrorMsg(null)} className="text-rose-400 hover:text-white">✕</button>
            </div>
          )}

          {/* Tab Content 1: Research Agent */}
          {activeTab === 'research' && (
            <div className="space-y-6">
              <ResearchForm onSubmit={handleStartResearch} isLoading={isLoading} />

              {(isLoading || plan.length > 0) && (
                <ExecutionGraph
                  currentNode={currentNode}
                  plan={plan}
                  logs={logs}
                  metrics={metrics}
                  statusMessage={statusMessage}
                />
              )}

              {finalReport && (
                <div className="space-y-4">
                  <div className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    Synthesized Research Report
                  </div>
                  <ReportViewer report={finalReport} evaluation={evaluation} topic={activeTopic} />
                </div>
              )}
            </div>
          )}

          {/* Tab Content 2: Source Inspector */}
          {activeTab === 'sources' && (
            <SourceCards sources={rawSources} />
          )}

          {/* Tab Content 3: MLOps Telemetry */}
          {activeTab === 'telemetry' && (
            <MLOpsTelemetry metrics={metrics} evaluation={evaluation} />
          )}

          {/* Tab Content 4: System Architecture */}
          {activeTab === 'architecture' && (
            <SystemArchitecture />
          )}
        </main>
      </div>
    </div>
  );
}
