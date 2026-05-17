"use client";

import { useState, useEffect, useMemo } from "react";
import { Chess, Square } from "chess.js";
import { Chessboard } from "react-chessboard";
import { useStockfish, EngineEval } from "@/lib/useStockfish";

// Types
import { Mode, MoveItem } from "@/types/chess";

// Utils
import { 
  calculateClassification, 
  getClassificationColor, 
  getClassificationData 
} from "@/utils/chess-utils";

// Components
import { EvalBar } from "./components/EvalBar";
import { MoveHistory } from "./components/MoveHistory";
import { GameControls } from "./components/GameControls";
import { StatusPanel } from "./components/StatusPanel";
import { GameReport } from "./components/GameReport";

export default function HomePage() {
  const { ready, engineEval, analyze, setSkillLevel } = useStockfish();

  const [game, setGame] = useState(new Chess());
  const [mode, setMode] = useState<Mode>("analyze");
  const [difficulty, setDifficulty] = useState(10);
  const [history, setHistory] = useState<MoveItem[]>([]);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(0);
  const [pgnInput, setPgnInput] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isAnalyzingAll, setIsAnalyzingAll] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  const boardWidth = 660;

  // Analysis Effect
  useEffect(() => {
    if (mode === "analyze" && engineEval.bestMove && !isAnalyzingAll) {
      const timer = setTimeout(() => {
        setHistory((prev) => {
          const newHistory = [...prev];
          if (newHistory[currentMoveIndex - 1]) {
            newHistory[currentMoveIndex - 1].eval = { ...engineEval };
          }
          return newHistory;
        });
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [engineEval, currentMoveIndex, mode, isAnalyzingAll]);

  // AI Move logic
  useEffect(() => {
    const isAtLatestMove = currentMoveIndex === history.length;

    if (mode === "versus" && isAtLatestMove && game.turn() === "b" && !game.isGameOver() && ready && !isAiThinking) {
      const timer = setTimeout(() => {
        setIsAiThinking(true);
        setSkillLevel(difficulty);
        analyze(game.fen(), 12);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [game, mode, ready, difficulty, analyze, setSkillLevel, isAiThinking, currentMoveIndex, history.length]);

  useEffect(() => {
    if (mode === "versus" && isAiThinking && engineEval.bestMove) {
      const timer = setTimeout(() => {
        makeMove(engineEval.bestMove!.slice(0, 2) as Square, engineEval.bestMove!.slice(2, 4) as Square);
        setIsAiThinking(false);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [engineEval.bestMove, mode, isAiThinking]);

  function makeMove(from: Square, to: Square) {
    try {
      const gameCopy = new Chess(game.fen());
      const result = gameCopy.move({ from, to, promotion: "q" });
      if (!result) return false;

      const moveItem: MoveItem = {
        san: result.san,
        from: result.from,
        to: result.to,
        fen: gameCopy.fen(),
      };

      const newHistory = [...history.slice(0, currentMoveIndex), moveItem];
      setHistory(newHistory);
      setGame(gameCopy);
      setCurrentMoveIndex(newHistory.length);

      if (mode === "analyze") analyze(gameCopy.fen());
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadPGN() {
    try {
      const tempGame = new Chess();
      tempGame.loadPgn(pgnInput);
      const moves = tempGame.history({ verbose: true });
      const rebuiltHistory: MoveItem[] = [];
      const replay = new Chess();

      for (const m of moves) {
        replay.move({ from: m.from, to: m.to, promotion: m.promotion ?? "q" });
        rebuiltHistory.push({
          san: m.san,
          from: m.from as Square,
          to: m.to as Square,
          fen: replay.fen(),
        });
      }

      setHistory(rebuiltHistory);
      setGame(replay);
      setCurrentMoveIndex(rebuiltHistory.length);
      setMode("analyze");
      if (rebuiltHistory.length > 0) analyze(replay.fen());
    } catch (e) {
      alert("Invalid PGN");
    }
  }

  const resetGame = () => {
    setGame(new Chess());
    setHistory([]);
    setCurrentMoveIndex(0);
    setPgnInput("");
  };

  const runFullAnalysis = async () => {
    if (history.length === 0) return;
    setMode("analyze");
    setIsAnalyzingAll(true);
    setAnalysisProgress(0);

    const analyzedHistory = [...history];
    const engineWorker = new Worker("/stockfish.js");
    engineWorker.postMessage("uci");
    engineWorker.postMessage("isready");

    const getNormalizedEval = (fen: string): Promise<number> => {
      return new Promise((resolve) => {
        engineWorker.postMessage(`position fen ${fen}`);
        engineWorker.postMessage("go depth 12");
        let lastCp = 0;
        const isBlack = fen.includes(" b ");
        const listener = (e: MessageEvent) => {
          const line = e.data;
          if (line.includes("score cp")) {
            const match = line.match(/score cp (-?\d+)/);
            if (match) lastCp = isBlack ? -parseInt(match[1]) : parseInt(match[1]);
          } else if (line.includes("score mate")) {
            const match = line.match(/score mate (-?\d+)/);
            if (match) {
              const mate = parseInt(match[1]);
              const score = mate > 0 ? 10000 : -10000;
              lastCp = isBlack ? -score : score;
            }
          }
          if (line.startsWith("bestmove")) {
            engineWorker.removeEventListener("message", listener);
            resolve(lastCp);
          }
        };
        engineWorker.addEventListener("message", listener);
      });
    };

    let prevScore = await getNormalizedEval("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    for (let i = 0; i < analyzedHistory.length; i++) {
      setAnalysisProgress(Math.round(((i + 1) / analyzedHistory.length) * 100));
      const currentScore = await getNormalizedEval(analyzedHistory[i].fen);
      analyzedHistory[i].eval = { cp: currentScore };
      const turn = i % 2 === 0 ? 1 : -1;
      const loss = (prevScore - currentScore) * turn;
      analyzedHistory[i].classification = calculateClassification(loss);
      prevScore = currentScore;
      if (i % 2 === 0) setHistory([...analyzedHistory]);
    }

    setHistory(analyzedHistory);
    setIsAnalyzingAll(false);
    engineWorker.terminate();
  };

  const goToMove = (index: number) => {
    if (index < 0 || index > history.length) return;
    const replay = new Chess();
    for (let i = 0; i < index; i++) {
      replay.move({ from: history[i].from, to: history[i].to, promotion: "q" });
    }
    setGame(replay);
    setCurrentMoveIndex(index);
    if (mode === "analyze") analyze(replay.fen());
  };

  const lastMoveStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    const lastMove = history[currentMoveIndex - 1];
    
    if (lastMove) {
      const color = getClassificationColor(lastMove.classification);
      styles[lastMove.from] = { backgroundColor: "rgba(255, 255, 255, 0.1)" };
      styles[lastMove.to] = { backgroundColor: color };
    }

    if (game.isCheckmate()) {
      const fen = game.fen();
      const turn = game.turn();
      const kingChar = turn === "w" ? "K" : "k";
      const rows = fen.split(" ")[0].split("/");
      let kingSquare = "";
      
      rows.forEach((row, rowIndex) => {
        let colIndex = 0;
        for (const char of row) {
          if (char === kingChar) {
            kingSquare = String.fromCharCode(97 + colIndex) + (8 - rowIndex);
            break;
          }
          if (isNaN(parseInt(char))) colIndex++;
          else colIndex += parseInt(char);
        }
      });

      if (kingSquare) {
        styles[kingSquare] = { backgroundColor: "rgb(231, 76, 60)", borderRadius: "50%" };
      }
    }
    return styles;
  }, [history, currentMoveIndex, game]);

  const classificationIcon = useMemo(() => {
    const lastMove = history[currentMoveIndex - 1];
    if (!lastMove || !lastMove.classification) return null;

    const { bg, icon } = getClassificationData(lastMove.classification);
    const square = lastMove.to;
    const file = square.charCodeAt(0) - 97;
    const rank = parseInt(square[1]) - 1;
    const squareSize = boardWidth / 8;
    const top = (7 - rank) * squareSize;
    const left = file * squareSize;

    return (
      <div className="absolute transition-all duration-300 pointer-events-none" style={{ top: top - 8, left: left + squareSize - 12, zIndex: 30 }}>
        <div className={`w-6 h-6 rounded-md ${bg} flex items-center justify-center text-white text-[10px] font-black shadow-lg shadow-black/50 border border-black/20`}>
          {icon}
        </div>
      </div>
    );
  }, [history, currentMoveIndex]);

  return (
    <main className="min-h-screen bg-[#0d0d0d] text-zinc-100 flex p-6 gap-8 font-sans justify-center selection:bg-yellow-500/20">
      <div className="flex flex-col gap-6">
        <div className="flex gap-4 items-stretch">
          <EvalBar engineEval={engineEval} />
          <div className="relative">
            <Chessboard
              position={game.fen()}
              boardWidth={boardWidth}
              onPieceDrop={makeMove}
              customBoardStyle={{ borderRadius: "4px", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8)" }}
              customDarkSquareStyle={{ backgroundColor: "#779556" }}
              customLightSquareStyle={{ backgroundColor: "#ebecd0" }}
              customSquareStyles={lastMoveStyles}
              customArrows={mode === "analyze" && engineEval.bestMove && /^[a-h][1-8][a-h][1-8]/.test(engineEval.bestMove) ? [
                [engineEval.bestMove.slice(0, 2) as Square, engineEval.bestMove.slice(2, 4) as Square, "rgba(255, 255, 255, 0.5)"]
              ] : []}
            />
            {classificationIcon}
          </div>
        </div>
        <div className="flex justify-between items-center bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
          <div className="flex bg-zinc-950 p-1.5 rounded-xl border border-zinc-800">
            <button onClick={() => setMode("analyze")} className={`px-8 py-2.5 rounded-lg font-black text-xs transition-all duration-300 ${mode === "analyze" ? "bg-zinc-800 text-yellow-500 shadow-lg" : "text-zinc-500 hover:text-zinc-300"}`}>ANALYSIS</button>
            <button onClick={() => setMode("versus")} className={`px-8 py-2.5 rounded-lg font-black text-xs transition-all duration-300 ${mode === "versus" ? "bg-zinc-800 text-yellow-500 shadow-lg" : "text-zinc-500 hover:text-zinc-300"}`}>VERSUS AI</button>
          </div>
          {mode === "versus" && (
            <div className="flex items-center gap-6 bg-zinc-950 px-5 py-2.5 rounded-xl border border-zinc-800">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Difficulty</span>
              <input type="range" min="0" max="20" value={difficulty} onChange={(e) => setDifficulty(Number(e.target.value))} className="w-32 accent-yellow-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer" />
              <span className="text-sm font-black text-yellow-500 w-6">{difficulty}</span>
            </div>
          )}
        </div>
      </div>

      <div className="w-[440px] flex flex-col gap-6 h-[800px]">
        <GameReport history={history} />
        <GameControls 
          pgnInput={pgnInput} 
          setPgnInput={setPgnInput} 
          loadPGN={loadPGN} 
          resetGame={resetGame} 
          runFullAnalysis={runFullAnalysis} 
          isAnalyzingAll={isAnalyzingAll} 
          analysisProgress={analysisProgress}
          historyLength={history.length}
        />
        <MoveHistory history={history} currentMoveIndex={currentMoveIndex} goToMove={goToMove} />
        <StatusPanel ready={ready} depth={engineEval.depth} />
      </div>
    </main>
  );
}
