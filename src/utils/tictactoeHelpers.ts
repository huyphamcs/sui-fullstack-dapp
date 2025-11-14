/**
 * Game state constants matching the Move contract
 */
export const TTT_GAME_STATE = {
  NOT_BEGIN: 0,
  IN_PROCESS: 1,
  ENDED: 2,
} as const;

export type TTTGameState = typeof TTT_GAME_STATE[keyof typeof TTT_GAME_STATE];

/**
 * Move constants matching the Move contract
 */
export const TTT_MOVE = {
  EMPTY: 5,      // MOVE
  MOVE_X: 10,    // MOVE_X
  MOVE_O: 15,    // MOVE_O
} as const;

/**
 * Get human-readable game state
 */
export function getGameStateText(state: number): string {
  switch (state) {
    case TTT_GAME_STATE.NOT_BEGIN:
      return "Waiting for opponent";
    case TTT_GAME_STATE.IN_PROCESS:
      return "In Progress";
    case TTT_GAME_STATE.ENDED:
      return "Ended";
    default:
      return "Unknown";
  }
}

/**
 * Winning lines for tic-tac-toe (indices 0-8)
 */
const WINNING_LINES = [
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row
  [0, 3, 6], // Left column
  [1, 4, 7], // Middle column
  [2, 5, 8], // Right column
  [0, 4, 8], // Diagonal \
  [2, 4, 6], // Diagonal /
];

/**
 * Check for winning line and return it
 */
export function getWinningLine(moves: number[]): number[] | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (
      moves[a] &&
      moves[a] !== TTT_MOVE.EMPTY &&
      moves[a] === moves[b] &&
      moves[a] === moves[c]
    ) {
      return line;
    }
  }
  return null;
}

/**
 * Get current player symbol
 */
export function getCurrentPlayerSymbol(turnCount: number): "X" | "O" {
  return turnCount % 2 === 0 ? "X" : "O";
}

/**
 * Check if board is full (tie game)
 */
export function isBoardFull(moves: number[]): boolean {
  return moves.length === 9 && moves.every((m) => m !== TTT_MOVE.EMPTY);
}
