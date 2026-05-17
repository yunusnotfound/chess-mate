"use client";

import { EngineEval } from "@/lib/useStockfish";

interface EvalBarProps {
  engineEval: EngineEval;
}

export function EvalBar({ engineEval }: EvalBarProps) {
  const evalValue = engineEval.cp || 0;
  const height = Math.min(Math.max(50 + evalValue / 10, 5), 95);

  return (
    <div className="w-12 bg-zinc-900 rounded-xl overflow-hidden flex flex-col-reverse relative border border-zinc-800/50 shadow-inner">
      <div 
        className="bg-white transition-all duration-1000 ease-in-out" 
        style={{ height: `${height}%` }} 
      />
      <div className="absolute top-4 left-0 w-full text-center text-[10px] font-black text-zinc-500 tracking-tighter">
        {engineEval.mate ? `M${engineEval.mate}` : (evalValue / 100).toFixed(1)}
      </div>
    </div>
  );
}
