"use client";

interface GameControlsProps {
  pgnInput: string;
  setPgnInput: (value: string) => void;
  loadPGN: () => void;
  resetGame: () => void;
  runFullAnalysis: () => void;
  isAnalyzingAll: boolean;
  analysisProgress: number;
  historyLength: number;
}

export function GameControls({
  pgnInput,
  setPgnInput,
  loadPGN,
  resetGame,
  runFullAnalysis,
  isAnalyzingAll,
  analysisProgress,
  historyLength
}: GameControlsProps) {
  return (
    <div className="bg-zinc-900/40 p-6 rounded-3xl border border-zinc-800/50 backdrop-blur-md space-y-5 shadow-xl">
      <textarea
        placeholder="Paste PGN to analyze..."
        className="w-full h-24 bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-xs font-mono focus:ring-1 focus:ring-yellow-500/50 outline-none transition-all resize-none placeholder:text-zinc-800"
        value={pgnInput}
        onChange={(e) => setPgnInput(e.target.value)}
      />
      
      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={loadPGN} 
          className="bg-zinc-100 text-black font-black py-3 rounded-xl hover:bg-white active:scale-95 transition-all text-xs uppercase tracking-widest"
        >
          Load PGN
        </button>
        <button 
          onClick={resetGame} 
          className="bg-zinc-800 text-zinc-300 font-black py-3 rounded-xl hover:bg-zinc-700 active:scale-95 transition-all text-xs uppercase tracking-widest"
        >
          Reset
        </button>
      </div>
      
      <button 
        disabled={isAnalyzingAll || historyLength === 0}
        onClick={runFullAnalysis} 
        className="w-full bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-500 border border-yellow-500/30 font-black py-4 rounded-xl hover:from-yellow-500/30 hover:to-orange-500/30 active:scale-[0.98] transition-all text-xs uppercase tracking-[0.2em] disabled:opacity-30"
      >
        {isAnalyzingAll ? (
          <div className="flex flex-col items-center gap-1">
            <span>Analyzing...</span>
            <div className="w-32 h-1 bg-yellow-500/20 rounded-full overflow-hidden">
               <div className="bg-yellow-500 h-full transition-all duration-300" style={{ width: `${analysisProgress}%` }} />
            </div>
          </div>
        ) : "Request Review"}
      </button>
    </div>
  );
}
