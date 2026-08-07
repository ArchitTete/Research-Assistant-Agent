import React from 'react';
import { Cpu, ArrowRight, GitCommit, Search, Filter, FileText, CheckCircle2, ShieldCheck, Database } from 'lucide-react';

export default function SystemArchitecture() {
  const nodes = [
    { title: "Planner Node", desc: "GPT-4o breaks user query into structured multi-step research plan", icon: GitCommit, badge: "GPT-4o" },
    { title: "Search Query Generator", desc: "GPT-4o-mini crafts targeted Tavily web search queries per step", icon: Search, badge: "GPT-4o-mini" },
    { title: "Tavily Search Executor", desc: "Fetches live web search results & content snippets asynchronously", icon: Database, badge: "Tavily API" },
    { title: "Source Distiller", desc: "Extracts factual nuggets & removes noise from search results", icon: Filter, badge: "GPT-4o-mini" },
    { title: "Synthesizer Node", desc: "Assembles comprehensive markdown research report with citations", icon: FileText, badge: "GPT-4o" },
    { title: "Quality Evaluator", desc: "Validates score (>0.7) & returns final approved research output", icon: CheckCircle2, badge: "Evaluator" },
  ];

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-2xl space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Cpu className="w-5 h-5 text-indigo-400" />
          LangGraph Multi-Agent System Architecture
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          State-graph state machine orchestration powered by FastAPI, LangGraph, OpenAI & Tavily Search.
        </p>
      </div>

      {/* Workflow Diagram Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {nodes.map((node, index) => {
          const Icon = node.icon;
          return (
            <div key={index} className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 relative hover:border-indigo-500/50 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                    {node.badge}
                  </span>
                </div>
                <h3 className="font-bold text-sm text-slate-100 mb-1">{node.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{node.desc}</p>
              </div>
              
              <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>Step #{index + 1}</span>
                {index < nodes.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tech Stack Specs */}
      <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-slate-500 block text-[10px] uppercase font-mono">Orchestration</span>
          <span className="font-semibold text-slate-200">LangGraph StateGraph</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px] uppercase font-mono">Search Engine</span>
          <span className="font-semibold text-slate-200">Tavily Search API</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px] uppercase font-mono">Backend Protocol</span>
          <span className="font-semibold text-slate-200">FastAPI WebSockets</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px] uppercase font-mono">MLOps Observability</span>
          <span className="font-semibold text-slate-200">LangSmith & MLflow</span>
        </div>
      </div>
    </div>
  );
}
