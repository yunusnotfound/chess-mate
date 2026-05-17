"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export type EngineEval = {
  cp?: number;
  mate?: number;
  bestMove?: string;
  depth?: number;
};

export function useStockfish() {
  const engineRef = useRef<Worker | null>(null);
  const [ready, setReady] = useState(false);
  const [engineEval, setEngineEval] = useState<EngineEval>({});
  
  const onMessage = useCallback((e: MessageEvent) => {
    const line = e.data;
    
    if (line === "uciok") {
      setReady(true);
    }

    if (line.startsWith("info depth")) {
      const depthMatch = line.match(/depth (\d+)/);
      const scoreMatch = line.match(/score (cp|mate) (-?\d+)/);
      const pvMatch = line.match(/pv (\w+)/);

      if (scoreMatch) {
        const type = scoreMatch[1];
        const value = parseInt(scoreMatch[2]);
        const depth = depthMatch ? parseInt(depthMatch[1]) : 0;
        const bestMove = pvMatch ? pvMatch[1] : undefined;

        setEngineEval(prev => ({
          ...prev,
          depth,
          bestMove: bestMove || prev.bestMove,
          cp: type === "cp" ? value : undefined,
          mate: type === "mate" ? value : undefined,
        }));
      }
    }

    if (line.startsWith("bestmove")) {
      const move = line.split(" ")[1];
      setEngineEval(prev => ({ ...prev, bestMove: move }));
    }
  }, []);

  useEffect(() => {
    // Load Stockfish from CDN to bypass GitHub 100MB limit
    const STOCKFISH_CDN = "https://cdn.jsdelivr.net/npm/stockfish@latest/src/stockfish.js";
    
    const initWorker = async () => {
      try {
        const response = await fetch(STOCKFISH_CDN);
        const script = await response.text();
        const blob = new Blob([script], { type: "application/javascript" });
        const workerUrl = URL.createObjectURL(blob);
        
        const engine = new Worker(workerUrl);
        engineRef.current = engine;

        engine.onmessage = onMessage;
        engine.postMessage("uci");
        engine.postMessage("isready");
      } catch (err) {
        console.error("Failed to load Stockfish from CDN:", err);
      }
    };

    initWorker();

    return () => {
      if (engineRef.current) engineRef.current.terminate();
    };
  }, [onMessage]);

  const sendMessage = useCallback((msg: string) => {
    if (engineRef.current) {
      engineRef.current.postMessage(msg);
    }
  }, []);

  const analyze = useCallback((fen: string, depth = 12) => {
    setEngineEval({});
    sendMessage(`position fen ${fen}`);
    sendMessage(`go depth ${depth}`);
  }, [sendMessage]);

  const stop = useCallback(() => {
    sendMessage("stop");
  }, [sendMessage]);

  const setSkillLevel = useCallback((level: number) => {
    sendMessage(`setoption name Skill Level value ${level}`);
  }, [sendMessage]);

  return {
    ready,
    engineEval,
    analyze,
    stop,
    setSkillLevel,
    sendMessage
  };
}
