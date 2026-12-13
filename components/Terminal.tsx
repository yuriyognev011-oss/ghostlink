import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface TerminalProps {
  logs: LogEntry[];
}

const Terminal: React.FC<TerminalProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="flex flex-col h-full bg-black font-mono text-xs border border-zinc-800 rounded-lg overflow-hidden">
      <div className="bg-zinc-900 px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
        <span className="text-zinc-400">журнал_узла.log</span>
        <div className="flex gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500"></div>
          <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
        </div>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-1">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 opacity-90 hover:opacity-100 transition-opacity">
            <span className="text-zinc-500 shrink-0">[{log.timestamp}]</span>
            <span className={`shrink-0 font-bold w-12 ${
              log.level === 'INFO' ? 'text-blue-400' :
              log.level === 'WARN' ? 'text-yellow-400' :
              log.level === 'enc' ? 'text-emerald-400' :
              'text-purple-400'
            }`}>
              {log.level.toUpperCase()}
            </span>
            <span className="text-zinc-300 break-all">{log.message}</span>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-zinc-600 italic">Ожидание инициализации узла...</div>
        )}
      </div>
    </div>
  );
};

export default Terminal;