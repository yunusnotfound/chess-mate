"use client";

import { MoveItem } from "@/types/chess";
import { getClassificationData } from "@/utils/chess-utils";

interface MoveHistoryProps {
  history: MoveItem[];
  currentMoveIndex: number;
  goToMove: (index: number) => void;
}

export function MoveHistory({ history, currentMoveIndex, goToMove }: MoveHistoryProps) {
  const groupedMoves = Array.from({ length: Math.ceil(history.length / 2) });

  return (
    <div className="bg-zinc-900/40 rounded-3xl border border-zinc-800/50 backdrop-blur-md flex-1 flex flex-col overflow-hidden shadow-xl">
      <div className="p-5 border-b border-zinc-800/50 flex justify-between items-center bg-zinc-800/20">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Move History</h3>
        <div className="flex gap-2">
          {[{ icon: "⏮", idx: 0 }, { icon: "⏴", idx: currentMoveIndex - 1 }, { icon: "⏵", idx: currentMoveIndex + 1 }, { icon: "⏭", idx: history.length }].map((btn, i) => (
            <button 
              key={i}
              onClick={() => goToMove(btn.idx)} 
              className="w-9 h-9 flex items-center justify-center hover:bg-zinc-800 rounded-xl transition-all text-zinc-500 hover:text-zinc-200"
            >
              {btn.icon}
            </button>
          ))}
        </div>
      </div>
      
      <div className="overflow-y-auto flex-1 p-3 scrollbar-hide space-y-1">
        {groupedMoves.map((_, i) => (
          <div key={i} className="grid grid-cols-12 gap-1.5 py-1 px-1 rounded-xl hover:bg-zinc-800/20 transition group">
            <div className="col-span-1 text-[10px] font-black text-zinc-800 flex items-center justify-center">{i + 1}</div>
            
            {/* White Move */}
            <div 
              className={`col-span-5 px-3 py-2.5 rounded-xl cursor-pointer flex justify-between items-center transition-all ${currentMoveIndex === i * 2 + 1 ? "bg-zinc-100 text-black font-black shadow-xl" : "hover:bg-zinc-800/50 text-zinc-300"}`}
              onClick={() => goToMove(i * 2 + 1)}
            >
              <span className="text-sm font-bold">{history[i * 2]?.san}</span>
              {history[i * 2]?.classification && (
                <div className={`w-5 h-5 rounded-md ${getClassificationData(history[i * 2].classification).bg} flex items-center justify-center`}>
                  <span className={`text-[10px] font-black text-white`}>
                    {getClassificationData(history[i * 2].classification).icon}
                  </span>
                </div>
              )}
            </div>

            {/* Black Move */}
            {history[i * 2 + 1] ? (
              <div 
                className={`col-span-5 px-3 py-2.5 rounded-xl cursor-pointer flex justify-between items-center transition-all ${currentMoveIndex === i * 2 + 2 ? "bg-zinc-100 text-black font-black shadow-xl" : "hover:bg-zinc-800/50 text-zinc-300"}`}
                onClick={() => goToMove(i * 2 + 2)}
              >
                <span className="text-sm font-bold">{history[i * 2 + 1].san}</span>
                {history[i * 2 + 1]?.classification && (
                  <div className={`w-5 h-5 rounded-md ${getClassificationData(history[i * 2 + 1].classification).bg} flex items-center justify-center`}>
                    <span className={`text-[10px] font-black text-white`}>
                      {getClassificationData(history[i * 2 + 1].classification).icon}
                    </span>
                  </div>
                )}
              </div>
            ) : <div className="col-span-5" />}
          </div>
        ))}
      </div>
    </div>
  );
}
