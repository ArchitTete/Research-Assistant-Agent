import React, { useState } from 'react';
import { 
  GitCommit, 
  Search, 
  Filter, 
  FileText, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Terminal, 
  Cpu, 
  ChevronDown, 
  ChevronUp,
  AlertCircle
} from 'lucide-react';

const GRAPH_NODES = [
  { id: 'planner', name: 'Planner', icon: GitCommit, desc: 'Breaking topic into steps' },
  { id: 'query_generator', name: 'Search Query Gen', icon: Search, desc: 'Generating Tavily queries' },
  { id: 'search_executor', name: 'Search Executor', icon: Search, desc: 'Retrieving web sources' },
  { id: 'source_filter', name: 'Source Distiller', icon: Filter, desc: 'Extracting key facts' },
  { id: 'synthesizer', name: 'Synthesizer', icon: FileText, desc: 'Writing markdown report' },
  { id: 'evaluator', name: 'Quality Evaluator', icon: CheckCircle2, desc: 'Verifying quality score' },
];

export default function ExecutionGraph({ currentNode, plan = [], logs = [], metrics = {}, statusMessage }) {
  const [showLogs, setShowLogs] = useState(true);

  // Map graph step active index
  const getNodeStatus = (nodeId) => {
    if (!currentNode) return 'pending';
    if (currentNode === nodeId) return 'active';

    const order = ['planner', 'query_generator', 'search_executor', 'source_filter', 'synthesizer', 'evaluator'];
    const currentIdx = order.indexOf(currentNode);
    const nodeIdx = order.indexOf(nodeId);

    if (currentIdx > nodeIdx) return 'completed';
    return 'pending';
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-2xl mb-8 space-y-6">
      {/* Header & Status Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-400" />
            LangGraph Execution Pipeline
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Real-time state machine telemetry streaming via WebSockets</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-900/90 px-3 py-1.5 rounded-full border border-slate-800 text-xs">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono text-slate-300">{statusMessage || 'Pipeline Standby'}</span>
        </div>
      </div>

      {/* Node Flow Visualizer */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {GRAPH_NODES.map((node) => {
          const status = getNodeStatus(node.id);
          const Icon = node.icon;

          return (
            <div
              key={node.id}
              className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                status === 'active'
                  ? 'bg-indigo-950/40 border-indigo-500 shadow-lg shadow-indigo-500/20 ring-1 ring-indigo-500'
                  : status === 'completed'
                  ? 'bg-slate-900/80 border-emerald-500/40 text-slate-300'
                  : 'bg-slate-900/30 border-slate-800/60 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-4 h-4 ${
                  status === 'active' ? 'text-indigo-400 animate-bounce' :
                  status === 'completed' ? 'text-emerald-400' : 'text-slate-500'
                }`} />
                {status === 'active' && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
                  </span>
                )}
                {status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-200">{node.name}</div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">{node.desc}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-900/90 p-4 rounded-xl border border-slate-800/80 text-xs">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <div>
            <div className="text-slate-400 text-[10px]">TOTAL TOKENS</div>
            <div className="font-mono font-semibold text-slate-200">{metrics.total_tokens || 0}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-emerald-400" />
          <div>
            <div className="text-slate-400 text-[10px]">ESTIMATED COST</div>
            <div className="font-mono font-semibold text-slate-200">${(metrics.estimated_cost_usd || 0).toFixed(4)}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-400" />
          <div>
            <div className="text-slate-400 text-[10px]">LATENCY</div>
            <div className="font-mono font-semibold text-slate-200">{metrics.total_latency_seconds ? `${metrics.total_latency_seconds}s` : 'Active'}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-indigo-400" />
          <div>
            <div className="text-slate-400 text-[10px]">RETRIEVED SOURCES</div>
            <div className="font-mono font-semibold text-slate-200">{metrics.sources_retrieved_count || 0}</div>
          </div>
        </div>
      </div>

      {/* Structured Research Plan Preview */}
      {plan && plan.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Research Plan Steps:</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {plan.map((step, i) => (
              <div key={i} className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-xs">
                <div className="font-semibold text-indigo-300 mb-1">Step {step.step_id || i+1}: {step.title}</div>
                <div className="text-slate-400 text-[11px] line-clamp-2">{step.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Real-time Agent Log Ticker */}
      <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
        <button
          onClick={() => setShowLogs(!showLogs)}
          className="w-full px-4 py-2.5 bg-slate-900/80 flex items-center justify-between text-xs font-mono text-slate-300 hover:bg-slate-800/80 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>Agent Execution Log Console ({logs.length} entries)</span>
          </div>
          {showLogs ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {showLogs && (
          <div className="p-3 max-h-40 overflow-y-auto font-mono text-[11px] space-y-1 text-slate-300 bg-slate-950/90">
            {logs.length === 0 ? (
              <div className="text-slate-600 italic">Waiting for execution updates...</div>
            ) : (
              logs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-indigo-400 select-none">&gt;</span>
                  <span>{log}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
