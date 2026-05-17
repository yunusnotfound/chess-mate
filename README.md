# ♟️ ChessMate

ChessMate is a high-performance, web-based chess analyzer and "Versus AI" platform. It allows users to import games via PGN, receive deep engine analysis with Chess.com-style move classifications, and play against various difficulty levels of the Stockfish 16.1 engine directly in the browser.

![ChessMate UI Preview](https://via.placeholder.com/800x450?text=ChessMate+Modern+UI+Preview)

## 🚀 Features

### 🔍 Analysis Mode
*   **PGN Import:** Seamlessly paste and load games from Chess.com, Lichess, or any standard PGN source.
*   **Move Classifications:** Advanced algorithm to identify **Brilliant (!!)**, **Great (!)**, **Best**, **Excellent**, **Inaccuracy**, **Mistake**, and **Blunder** moves.
*   **Game Report:** Comprehensive post-game summary including **Accuracy Percentages** for both players and a move-quality breakdown.
*   **Best Move Arrows:** Real-time visual suggestions showing Stockfish's top recommendation for any position.
*   **Iconic Indicators:** Move quality icons rendered directly on the chessboard for immediate feedback.

### 🤖 Versus AI Mode
*   **Stockfish 16.1 Integration:** Powered by a high-performance UCI engine running in a Web Worker to ensure smooth UI performance.
*   **Adjustable Difficulty:** 21 levels of difficulty (0-20) to challenge players of all skill levels.
*   **Live Evaluation:** Dynamic evaluation bar showing the centipawn advantage or mate distance.

### 🎨 Modern UX/UI
*   **Tailwind CSS 4:** Built with the latest styling engine for a sleek, dark-mode aesthetic.
*   **React 19 & Next.js 15:** Utilizing the latest React features for efficient state management and performance.
*   **Responsive Design:** Optimized for large-screen analysis and interactive play.

---

## 🛠️ Technical Architecture

ChessMate is built with a modular, maintainable folder structure:

```text
src/
├── app/
│   ├── components/       # Modular UI components (EvalBar, MoveHistory, etc.)
│   ├── globals.css       # Tailwind 4 configuration and custom utilities
│   ├── layout.tsx        # Next.js Root Layout
│   └── page.tsx          # Main application entry point & state management
├── lib/
│   └── useStockfish.ts   # Custom hook for Stockfish Worker communication
├── types/
│   └── chess.ts          # Shared TypeScript interfaces and types
└── utils/
    └── chess-utils.ts    # Accuracy formulas and classification logic
```

---

## 🚦 Getting Started

### Prerequisites
*   Node.js 18.x or higher
*   npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/chess-mate.git
   cd chess-mate
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Usage

1.  **To Play:** Switch to **Versus AI** mode, set your difficulty, and make your first move.
2.  **To Analyze:** Switch to **Analysis** mode, paste a PGN into the text area, and click **Load PGN**.
3.  **To Review:** Click **Request Review** to start a deep sequential analysis of every move in the current game.
4.  **Navigation:** Use the ⏮, ⏴, ⏵, ⏭ buttons or click directly on any move in the history to jump to that position.

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments
*   [Stockfish](https://stockfishchess.org/) for the world-class chess engine.
*   [Chess.js](https://github.com/jhlywa/chess.js) for move validation and PGN parsing.
*   [React-Chessboard](https://github.com/Clariity/react-chessboard) for the flexible board UI.
