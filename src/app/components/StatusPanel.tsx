"use client";

interface StatusPanelProps {
  ready: boolean;
  depth?: number;
}

export function StatusPanel({ ready, depth }: StatusPanelProps) {
  return (
    <div className="bg-zinc-900/80 p-5 rounded-3xl border border-zinc-800/50 flex items-center justify-between shadow-2xl backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className={`w-2.5 h-2.5 rounded-full ${ready ? "bg-green-500" : "bg-red-500"}`} />
          {ready && <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-green-500 animate-ping opacity-40" />}
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-zinc-200 leading-none tracking-widest uppercase">Stockfish 16.1</span>
          <span className="text-[8px] font-bold text-zinc-600 uppercase tracking-tighter mt-1">NNUE ENGINE READY</span>
        </div>
      </div>
      <div className="flex flex-col items-end">
        {depth && (
          <span className="text-[10px] font-black text-yellow-500/80 uppercase tracking-widest">
            DEPTH {depth}
          </span>
        )}
      </div>
    </div>
  );
}
