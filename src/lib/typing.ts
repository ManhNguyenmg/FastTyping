/**
 * FastTyping Typing Utilities
 * Core calculation functions for the typing engine — matches 10FastFingers standard.
 */

/**
 * Calculate accuracy as percentage of correct words.
 */
export function calculateAccuracy(correctWords: number, totalWords: number): number {
  if (totalWords === 0) return 0;
  return Math.round((correctWords / totalWords) * 100);
}

/**
 * Calculate penalty for wrong words — full word length deducted (10FF standard).
 */
export function calculatePenalty(wordLength: number): number {
  return wordLength;
}

/**
 * Calculate net WPM.
 * Formula: (correct_keystrokes - wrong_keystrokes) / 5 / elapsed_minutes
 */
export function calculateWpm(
  correctKeystrokes: number,
  wrongKeystrokes: number,
  elapsedMs: number
): number {
  const elapsedMin = elapsedMs / 60000;
  if (elapsedMin <= 0) return 0;
  const net = Math.max(0, correctKeystrokes - wrongKeystrokes);
  return Math.round((net / 5) / elapsedMin);
}

/**
 * Calculate raw WPM (no penalty).
 */
export function calculateRawWpm(
  totalKeystrokes: number,
  elapsedMs: number
): number {
  const elapsedMin = elapsedMs / 60000;
  if (elapsedMin <= 0) return 0;
  return Math.round((totalKeystrokes / 5) / elapsedMin);
}
