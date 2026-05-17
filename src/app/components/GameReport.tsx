"use client";

import { MoveItem, Classification } from "@/types/chess";
import { getClassificationData, calculateAccuracy } from "@/utils/chess-utils";
import { useMemo } from "react";

interface GameReportProps {
  history: MoveItem[];
}

export function GameReport({ history }: GameReportProps) {
  const summary = useMemo(() => {
    const counts = { White: {} as Record<string, number>, Black: {} as Record<string, number> };
    const classes: Classification[] = ["Brilliant", "Great", "Best", "Excellent", "Good", "Book", "Inaccuracy", "Mistake", "Blunder"];
    
    classes.forEach(c => { counts.White[c] = 0; counts.Black[c] = 0; });
    
    history.forEach((m, i) => {
        const side = i % 2 === 0 ? "White" : "Black";
        if (m.classification) counts[side][m.classification]++;
    });

    const whiteMoves = history.filter((_, i) => i % 2 === 0);
    const blackMoves = history.filter((_, i) => i % 2 !== 0);

    return {
        counts,
        whiteAccuracy: calculateAccuracy(whiteMoves),
        blackAccuracy: calculateAccuracy(blackMoves)
    };
  }, [history]);

  if (history.length === 0 || !history[0].classification) return null;

  return (
    <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-3xl border border-zinc-800/50 shadow-2xl space-y-6">
      <div className="flex justify-between items-center">
         <div className="flex flex-col">
           <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Accuracy</span>
           <div className="flex items-baseline gap-2">
             <span className="text-3xl font-black text-white">{summary.whiteAccuracy.toFixed(1)}%</span>
             <span className="text-xs font-bold text-zinc-600">vs</span>
             <span className="text-2xl font-black text-zinc-400">{summary.blackAccuracy.toFixed(1)}%</span>
           </div>
         </div>
         <div className="flex gap-1">
           {["Blunder", "Mistake", "Inaccuracy"].map(c => (
             <div key={c} className="flex flex-col items-center px-3 py-1 bg-zinc-800/50 rounded-lg">
                <span className="text-[8px] font-black uppercase text-zinc-600 mb-1">{c[0]}</span>
                <span className={`text-xs font-black ${getClassificationData(c as Classification).color}`}>
                  {summary.counts.White[c]}
                </span>
             </div>
           ))}
         </div>
      </div>
      
      <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden flex">
         <div className="bg-white h-full transition-all duration-1000" style={{ width: `${summary.whiteAccuracy}%` }} />
         <div className="bg-zinc-600 h-full transition-all duration-1000" style={{ width: `${summary.blackAccuracy}%` }} />
      </div>
    </div>
  );
}
