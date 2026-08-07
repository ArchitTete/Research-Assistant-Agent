import React, { useState } from 'react';
import { marked } from 'marked';
import { FileText, Copy, Check, Download, Award, Code, Eye } from 'lucide-react';

export default function ReportViewer({ report, evaluation, topic }) {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState('rendered'); // 'rendered' or 'raw'

  if (!report) {
    return (
      <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800">
        <FileText className="w-10 h-10 text-slate-600 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-400">Synthesized Report Will Appear Here</h3>
        <p className="text-xs text-slate-500 mt-1">Once the agent completes research planning and synthesis, the structured markdown paper will render below.</p>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Research_Report_${(topic || 'Report').replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderedHtml = marked.parse(report);

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-2xl space-y-6">
      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            Synthesized Research Report
          </h2>
          {evaluation && evaluation.score && (
            <span className="text-xs px-3 py-1 rounded-full font-mono bg-emerald-950 text-emerald-300 border border-emerald-800/60 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              Quality Score: {(evaluation.score * 100).toFixed(0)}%
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode(viewMode === 'rendered' ? 'raw' : 'rendered')}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700/80 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all"
          >
            {viewMode === 'rendered' ? <Code className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{viewMode === 'rendered' ? 'Raw Markdown' : 'Rendered View'}</span>
          </button>

          <button
            onClick={handleCopy}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700/80 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 shadow-md transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .MD</span>
          </button>
        </div>
      </div>

      {/* Quality Evaluation Feedback Banner */}
      {evaluation && evaluation.feedback && (
        <div className="bg-slate-900/90 border-l-4 border-indigo-500 p-4 rounded-r-xl text-xs space-y-1">
          <div className="font-semibold text-indigo-300 flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            Peer Review Evaluator Critique:
          </div>
          <div className="text-slate-300">{evaluation.feedback}</div>
        </div>
      )}

      {/* Report Content View */}
      {viewMode === 'rendered' ? (
        <div 
          className="markdown-body bg-slate-950/80 p-6 rounded-xl border border-slate-900 overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      ) : (
        <textarea
          readOnly
          value={report}
          className="w-full h-96 bg-slate-950 font-mono text-xs text-indigo-200 p-4 rounded-xl border border-slate-900 focus:outline-none"
        />
      )}
    </div>
  );
}
