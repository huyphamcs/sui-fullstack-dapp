// Card suits and ranks
export const SUITS = ["♠", "♥", "♦", "♣"] as const;
export const SUIT_NAMES = ["Spades", "Hearts", "Diamonds", "Clubs"] as const;
export const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] as const;

export type Suit = typeof SUITS[number];
export type Rank = typeof RANKS[number];

export interface CardInfo {
  suit: Suit;
  suitName: typeof SUIT_NAMES[number];
  rank: Rank;
  value: number;
  color: "red" | "black";
  cardNumber: number;
}

/**
 * Convert card number (0-51) to suit and rank
 * @param cardNumber - Number from 0 to 51
 * @returns Card information including suit, rank, and value
 */
export function getCardInfo(cardNumber: number): CardInfo {
  const suitIndex = Math.floor(cardNumber / 13);
  const rankIndex = cardNumber % 13;

  const suit = SUITS[suitIndex];
  const suitName = SUIT_NAMES[suitIndex];
  const rank = RANKS[rankIndex];
  const color = (suitName === "Hearts" || suitName === "Diamonds") ? "red" : "black";

  // Calculate card value for blackjack
  let value: number;
  if (rankIndex === 0) { // Ace
    value = 11; // Can be 1 or 11, handled in game logic
  } else if (rankIndex >= 10) { // J, Q, K
    value = 10;
  } else {
    value = rankIndex + 1; // 2-10
  }

  return {
    suit,
    suitName,
    rank,
    value,
    color,
    cardNumber,
  };
}

/**
 * Get card display string
 * @param cardNumber - Number from 0 to 51
 * @returns Display string like "A♠" or "10♥"
 */
export function getCardDisplay(cardNumber: number): string {
  const { rank, suit } = getCardInfo(cardNumber);
  return `${rank}${suit}`;
}

/**
 * Check if card is an Ace
 * @param cardNumber - Number from 0 to 51
 * @returns True if card is an Ace
 */
export function isAce(cardNumber: number): boolean {
  return cardNumber % 13 === 0;
}

/**
 * Check if card is a face card (J, Q, K)
 * @param cardNumber - Number from 0 to 51
 * @returns True if card is a face card
 */
export function isFaceCard(cardNumber: number): boolean {
  const rankIndex = cardNumber % 13;
  return rankIndex >= 10;
}
