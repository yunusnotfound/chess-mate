import { Square } from "chess.js";
import { EngineEval } from "@/lib/useStockfish";

export type Classification = 
  | "Brilliant" 
  | "Great" 
  | "Best" 
  | "Excellent" 
  | "Good" 
  | "Book" 
  | "Inaccuracy" 
  | "Mistake" 
  | "Blunder" 
  | "Missed";

export type MoveItem = {
  san: string;
  from: Square;
  to: Square;
  fen: string;
  eval?: EngineEval;
  classification?: Classification;
  accuracy?: number;
};

export type Mode = "analyze" | "versus";
