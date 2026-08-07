import React, { useState } from 'react';
import { Rocket, HelpCircle, Sparkles } from 'lucide-react';

const SUGGESTED_TOPICS = [
  "Quantum Computing Benchmarks 2026",
  "Agentic AI Frameworks Comparison: LangGraph vs Autogen",
  "Solid State Battery Commercialization Roadmap",
  "Generative AI in Clinical Trial Optimization"
];

export default function ResearchForm({ onSubmit, isLoading }) {
  const [topic, setTopic] = useState('Quantum Computing Benchmarks 2026');
  const [depth, setDepth] = useState('standard');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topic.trim() || isLoading) return;
    onSubmit({ topic: topic.trim(), depth });
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl p-6 border border-slate-800 shadow-2xl mb-8">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          {/* Research Topic / Query */}
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
              <span>Research Topic / Query</span>
              <span className="text-slate-500 hover:text-slate-300 cursor-pointer flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
              </span>
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Quantum Computing Benchmarks 2026..."
              disabled={isLoading}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all shadow-inner text-sm"
            />
          </div>

          {/* Research Depth Select */}
          <div className="md:col-span-1">
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Research Depth
            </label>
            <select
              value={depth}
              onChange={(e) => setDepth(e.target.value)}
              disabled={isLoading}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm cursor-pointer"
            >
              <option value="quick">quick (2-3 steps)</option>
              <option value="standard">standard (3-4 steps)</option>
              <option value="deep">deep (4-5 steps)</option>
            </select>
          </div>
        </div>

        {/* Start Multi-Step Research Action Button */}
        <div>
          <button
            type="submit"
            disabled={!topic.trim() || isLoading}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-rose-500 via-red-500 to-rose-600 hover:from-rose-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-950/40 active:scale-[0.99]"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Running Multi-Step Agent Pipeline...</span>
              </>
            ) : (
              <span>🚀 Start Multi-Step Research</span>
            )}
          </button>
        </div>

        {/* Suggested Quick Chips */}
        <div className="pt-2 border-t border-slate-800/60">
          <div className="text-[11px] text-slate-500 font-mono mb-2">EXAMPLE QUERIES:</div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_TOPICS.map((suggested, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setTopic(suggested)}
                disabled={isLoading}
                className="text-xs bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-600 text-slate-400 hover:text-white px-3 py-1.5 rounded-lg transition-all text-left"
              >
                {suggested}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
