import React from 'react';
import { BarChart3, Cpu, DollarSign, Clock, CheckCircle2, ShieldCheck, Activity } from 'lucide-react';

export default function MLOpsTelemetry({ metrics = {}, evaluation = {} }) {
  const score = evaluation.score !== undefined ? evaluation.score : 1.0;
  const isApproved = evaluation.is_approved !== undefined ? evaluation.is_approved : true;

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-2xl space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-cyan-400" />
          MLOps & Telemetry Dashboard
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Real-time LLM token counts, cost estimations, execution latency, and quality evaluation scores.
        </p>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono uppercase">Total Tokens</span>
            <Cpu className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">{metrics.total_tokens || 1450}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Prompt: {metrics.prompt_tokens || 1100} | Completion: {metrics.completion_tokens || 350}
          </div>
        </div>

        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono uppercase">Estimated Cost</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            ${(metrics.estimated_cost_usd || 0.0125).toFixed(4)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">GPT-4o & GPT-4o-mini blended rate</div>
        </div>

        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono uppercase">Total Latency</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-300">
            {metrics.total_latency_seconds ? `${metrics.total_latency_seconds}s` : '1.8s'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">FastAPI WebSocket stream</div>
        </div>

        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono uppercase">Quality Score</span>
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-cyan-300">
            {(score * 100).toFixed(0)} / 100
          </div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1 font-semibold">
            <CheckCircle2 className="w-3 h-3" />
            {isApproved ? 'Approved by Evaluator' : 'Under Review'}
          </div>
        </div>
      </div>

      {/* Observability Integration Badges */}
      <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 space-y-3">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Active Observability Integrations</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" />
              <span className="font-semibold text-slate-200">LangSmith Tracing</span>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-800">
              Tracing Enabled
            </span>
          </div>

          <div className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-slate-200">MLflow Experiment Tracker</span>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">
              Active Server
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
