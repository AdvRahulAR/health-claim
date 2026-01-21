import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Terminal, ChevronUp, ChevronDown, Activity, Cpu } from 'lucide-react';

interface DevConsoleProps {
  logs: LogEntry[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const DevConsole: React.FC<DevConsoleProps> = ({ logs, isOpen, setIsOpen }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, isOpen]);

  return (
    <div className={`fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-white/10 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] transition-all duration-300 z-50 flex flex-col ${isOpen ? 'h-80 max-h-[50vh]' : 'h-12'}`}>
      {/* Header */}
      <div 
        className="h-12 shrink-0 flex items-center justify-between px-4 md:px-6 bg-neutral-900/50 cursor-pointer hover:bg-neutral-800 transition-colors border-b border-white/5"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <div className="hidden md:flex gap-1.5 mr-2">
               <div className="w-2.5 h-2.5 rounded-full bg-neutral-700 hover:bg-red-500 transition-colors"></div>
               <div className="w-2.5 h-2.5 rounded-full bg-neutral-700 hover:bg-yellow-500 transition-colors"></div>
               <div className="w-2.5 h-2.5 rounded-full bg-neutral-700 hover:bg-emerald-500 transition-colors"></div>
          </div>
          <div className="flex items-center gap-2 text-xs md:text-sm font-mono text-emerald-400">
             <Terminal size={14} />
             <span className="font-bold tracking-tight">GEMINI_AGENT_STREAM</span>
          </div>
          {logs.length > 0 && (
            <span className="bg-white/10 text-neutral-300 border border-white/10 text-[10px] px-2 py-0.5 rounded-full font-mono">
              {logs.length} EVENTS
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-[10px] text-neutral-500 font-mono uppercase tracking-wider">
                <Activity size={12} className="animate-pulse-slow text-emerald-500" />
                Network: Secure
            </div>
            <div className="text-neutral-500 hover:text-white transition-colors">
                {isOpen ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
            </div>
        </div>
      </div>

      {/* Content */}
      {isOpen && (
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 font-mono text-xs space-y-4 scrollbar-thin scrollbar-thumb-neutral-800 scrollbar-track-transparent">
          {logs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-neutral-600 gap-2 opacity-50">
                <Cpu size={32} />
                <p>System initialized. Waiting for agent activity...</p>
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="group relative pl-4 border-l-2 border-neutral-800 hover:border-white transition-colors animate-fade-in">
                <div className="absolute left-[-5px] top-0 w-2 h-2 rounded-full bg-black border-2 border-neutral-800 group-hover:border-white transition-colors"></div>
                
                <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                  <span className="text-neutral-500 select-none">[{log.timestamp.split('T')[1].split('.')[0]}]</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider ${
                    log.source.includes('Pro') ? 'bg-neutral-800 text-white border border-white/20' :
                    log.source.includes('Search') ? 'bg-neutral-800 text-blue-300 border border-blue-500/20' :
                    'bg-neutral-900 text-neutral-400'
                  }`}>
                    {log.source.toUpperCase()}
                  </span>
                  <span className="text-emerald-400 font-semibold">{log.action}</span>
                </div>
                
                <div className="bg-neutral-900/50 rounded-lg p-3 border border-white/5 group-hover:border-white/10 transition-colors">
                    <pre className="text-neutral-300 overflow-x-auto whitespace-pre-wrap break-all font-mono leading-relaxed">
                    {JSON.stringify(log.details, null, 2)}
                    </pre>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default DevConsole;