/**
 * Game status constants matching the Move contract
 */
export const GAME_STATUS = {
  NOT_BEGIN: 1,
  IN_PROCESS: 2,
  ENDED: 3,
} as const;

export type GameStatus = typeof GAME_STATUS[keyof typeof GAME_STATUS];

/**
 * Get human-readable game status
 */
export function getGameStatusText(status: number): string {
  switch (status) {
    case GAME_STATUS.NOT_BEGIN:
      return "Not Started";
    case GAME_STATUS.IN_PROCESS:
      return "In Progress";
    case GAME_STATUS.ENDED:
      return "Ended";
    default:
      return "Unknown";
  }
}

/**
 * Check if player has blackjack (21 with 2 cards)
 */
export function isBlackjack(sum: number, cardCount: number): boolean {
  return sum === 21 && cardCount === 2;
}

/**
 * Check if hand is bust
 */
export function isBust(sum: number): boolean {
  return sum > 21;
}

/**
 * Get result message based on game outcome
 */
export function getResultMessage(
  playerSum: number,
  houseSum: number,
  winner: string,
  playerAddress: string
): string {
  if (winner === "0x0") {
    return "It's a tie! Your bet is returned.";
  }

  const playerWon = winner.toLowerCase() === playerAddress.toLowerCase();

  if (playerSum > 21) {
    return `Bust! You went over 21.`;
  }

  if (houseSum > 21) {
    return `Dealer busted! You win!`;
  }

  if (playerWon) {
    if (isBlackjack(playerSum, 2)) {
      return `Blackjack! You win!`;
    }
    return `You win! ${playerSum} beats ${houseSum}`;
  }

  if (isBlackjack(houseSum, 2)) {
    return `Dealer has Blackjack. You lose.`;
  }

  return `You lose. ${houseSum} beats ${playerSum}`;
}

/**
 * Format SUI amount from MIST (1 SUI = 1,000,000,000 MIST)
 */
export function formatSUI(mist: bigint | number | string): string {
  const amount = typeof mist === "bigint" ? mist : BigInt(mist);
  const sui = Number(amount) / 1_000_000_000;
  return sui.toFixed(4);
}

/**
 * Convert SUI to MIST
 */
export function suiToMist(sui: number): bigint {
  return BigInt(Math.floor(sui * 1_000_000_000));
}

/**
 * Validate bet amount
 */
export function validateBet(betAmount: number, balance: bigint): {
  valid: boolean;
  error?: string;
} {
  if (betAmount <= 0) {
    return { valid: false, error: "Bet must be greater than 0" };
  }

  const betMist = suiToMist(betAmount);
  if (betMist > balance) {
    return { valid: false, error: "Insufficient balance" };
  }

  return { valid: true };
}
