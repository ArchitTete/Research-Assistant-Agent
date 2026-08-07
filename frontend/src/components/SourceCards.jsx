import React from 'react';
import { ExternalLink, Globe, ShieldCheck, Tag } from 'lucide-react';

export default function SourceCards({ sources = [] }) {
  if (!sources || sources.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center border border-slate-800">
        <Globe className="w-8 h-8 text-slate-600 mx-auto mb-3" />
        <h3 className="text-sm font-semibold text-slate-400">No Web Sources Retrieved Yet</h3>
        <p className="text-xs text-slate-500 mt-1">Web search results will appear here in real-time as Tavily executes queries.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 mb-8">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <Globe className="w-4 h-4 text-cyan-400" />
          Retrieved Web Sources ({sources.length})
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sources.map((source, index) => {
          let domain = 'web';
          try {
            domain = new URL(source.url).hostname.replace('www.', '');
          } catch (e) {}

          return (
            <div
              key={index}
              className="glass-card rounded-xl p-4 border border-slate-800/90 hover:border-indigo-500/50 transition-all hover:shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-mono font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800/60 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <Globe className="w-2.5 h-2.5" />
                    {domain}
                  </span>
                  {source.score && (
                    <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      {(source.score * 100).toFixed(0)}% match
                    </span>
                  )}
                </div>

                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sm text-slate-200 hover:text-cyan-300 transition-colors line-clamp-2 flex items-start gap-1 group"
                >
                  <span>{source.title || 'Untitled Web Source'}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5" />
                </a>

                <p className="text-xs text-slate-400 line-clamp-3 mt-2 leading-relaxed">
                  {source.snippet}
                </p>
              </div>

              {source.step_id && (
                <div className="mt-3 pt-2 border-t border-slate-800/60 text-[10px] text-slate-500 flex items-center gap-1">
                  <Tag className="w-2.5 h-2.5 text-indigo-400" />
                  <span>Research Step #{source.step_id}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
