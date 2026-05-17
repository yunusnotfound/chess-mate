import { Classification, MoveItem } from "@/types/chess";

export const getClassificationData = (cls?: Classification) => {
  switch (cls) {
    case "Brilliant": return { color: "text-cyan-400", bg: "bg-cyan-500", icon: "!!" };
    case "Great": return { color: "text-blue-400", bg: "bg-blue-500", icon: "!" };
    case "Best": return { color: "text-green-500", bg: "bg-green-500", icon: "★" };
    case "Excellent": return { color: "text-emerald-400", bg: "bg-emerald-500", icon: "○" };
    case "Good": return { color: "text-zinc-300", bg: "bg-zinc-500", icon: "✓" };
    case "Book": return { color: "text-orange-300", bg: "bg-orange-400", icon: "📖" };
    case "Inaccuracy": return { color: "text-yellow-500", bg: "bg-yellow-500", icon: "?" };
    case "Mistake": return { color: "text-orange-500", bg: "bg-orange-500", icon: "?" };
    case "Blunder": return { color: "text-red-500", bg: "bg-red-500", icon: "??" };
    case "Missed": return { color: "text-pink-500", bg: "bg-pink-500", icon: "✗" };
    default: return { color: "text-zinc-500", bg: "bg-zinc-500", icon: "" };
  }
};

export const getClassificationColor = (cls?: Classification, opacity = 0.4) => {
  switch (cls) {
    case "Brilliant": return `rgba(1, 215, 255, ${opacity})`;
    case "Great": return `rgba(52, 152, 219, ${opacity})`;
    case "Best": return `rgba(39, 174, 96, ${opacity})`;
    case "Excellent": return `rgba(46, 204, 113, ${opacity})`;
    case "Good": return `rgba(150, 150, 150, ${opacity})`;
    case "Book": return `rgba(212, 175, 55, ${opacity})`;
    case "Inaccuracy": return `rgba(241, 196, 15, ${opacity})`;
    case "Mistake": return `rgba(230, 126, 34, ${opacity})`;
    case "Blunder": return `rgba(231, 76, 60, ${opacity})`;
    case "Missed": return `rgba(255, 0, 150, ${opacity})`;
    default: return `rgba(255, 255, 0, ${opacity})`; 
  }
};

export const calculateClassification = (loss: number): Classification => {
  const absLoss = Math.abs(loss);
  if (absLoss <= 5) return "Best";
  if (absLoss <= 25) return "Excellent";
  if (absLoss <= 55) return "Good";
  if (absLoss <= 120) return "Inaccuracy";
  if (absLoss <= 250) return "Mistake";
  return "Blunder";
};

export const calculateAccuracy = (moves: MoveItem[]) => {
  if (moves.length === 0) return 0;
  const totalLoss = moves.reduce((acc, m) => {
    const cls = m.classification;
    if (cls === "Best" || cls === "Brilliant") return acc + 0;
    if (cls === "Excellent") return acc + 5;
    if (cls === "Good") return acc + 15;
    if (cls === "Inaccuracy") return acc + 40;
    if (cls === "Mistake") return acc + 80;
    if (cls === "Blunder") return acc + 150;
    return acc + 20;
  }, 0);
  return Math.max(0, Math.min(100, 100 - (totalLoss / moves.length)));
};
