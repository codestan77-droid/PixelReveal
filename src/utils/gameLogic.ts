import { PuzzleItem, PlayerStats } from '../types';

export function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?'"’]/g, '')
    .replace(/\s+/g, ' ');
}

// Levenshtein Distance calculation for fuzzy matching
export function getLevenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

export function calculateSimilarity(s1: string, s2: string): number {
  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;
  const longerLength = longer.length;
  if (longerLength === 0) return 1.0;
  return (longerLength - getLevenshteinDistance(longer, shorter)) / longerLength;
}

export interface GuessEvaluation {
  isCorrect: boolean;
  isClose: boolean;
  feedbackMessage: string;
}

export function evaluateGuess(input: string, puzzle: PuzzleItem): GuessEvaluation {
  const cleanInput = normalizeString(input);
  if (!cleanInput) {
    return { isCorrect: false, isClose: false, feedbackMessage: 'Please type a guess!' };
  }

  // Strip leading articles for comparison
  const stripArticles = (s: string) => s.replace(/^(the|a|an)\s+/i, '').trim();
  const inputWithoutArticles = stripArticles(cleanInput);

  const targetList = [
    normalizeString(puzzle.title),
    ...puzzle.aliases.map(normalizeString),
  ];

  for (const target of targetList) {
    const targetWithoutArticles = stripArticles(target);

    // 1. Exact match
    if (cleanInput === target || inputWithoutArticles === targetWithoutArticles) {
      return { isCorrect: true, isClose: false, feedbackMessage: 'Brilliant! Spot on!' };
    }

    // 2. High Levenshtein similarity (typo forgiveness)
    const dist = getLevenshteinDistance(inputWithoutArticles, targetWithoutArticles);
    const maxLen = Math.max(inputWithoutArticles.length, targetWithoutArticles.length);
    const similarity = calculateSimilarity(inputWithoutArticles, targetWithoutArticles);

    // Small word (<= 5 chars): distance <= 1
    // Medium word (6-10 chars): distance <= 2
    // Long word (> 10 chars): distance <= 3 or similarity > 0.85
    const isTypoAcceptable =
      (maxLen <= 5 && dist <= 1 && similarity >= 0.75) ||
      (maxLen > 5 && maxLen <= 10 && dist <= 2 && similarity >= 0.8) ||
      (maxLen > 10 && dist <= 3 && similarity >= 0.85);

    if (isTypoAcceptable) {
      return { isCorrect: true, isClose: false, feedbackMessage: 'Correct! (Slight typo accepted)' };
    }

    // 3. Close match / partial match notification
    if (dist <= 3 || similarity >= 0.7) {
      return { isCorrect: false, isClose: true, feedbackMessage: 'So close! Check your spelling!' };
    }
  }

  return { isCorrect: false, isClose: false, feedbackMessage: 'Not quite! An image tile was revealed.' };
}

export function generateLetterMask(title: string, revealedPercentage: number): string {
  // Reveal letters gradually if revealedPercentage > 50%
  const words = title.split(' ');
  return words
    .map((word) => {
      const letters = word.split('');
      return letters
        .map((char, index) => {
          if (!/[a-zA-Z0-9]/.test(char)) return char;
          // First letter is always revealed if > 30% uncovered
          if (index === 0 && revealedPercentage >= 30) return char;
          // Last letter revealed if > 60% uncovered
          if (index === letters.length - 1 && revealedPercentage >= 60) return char;
          // Middle vowels revealed if > 80% uncovered
          if (/[aeiouAEIOU]/.test(char) && revealedPercentage >= 80) return char;
          return '_';
        })
        .join(' ');
    })
    .join('   ');
}

export function calculateRoundScore(
  totalTiles: number,
  revealedTilesCount: number,
  wrongGuessesCount: number,
  timeSecondsTaken: number,
  streak: number
): {
  baseScore: number;
  mysteryBonus: number;
  speedBonus: number;
  streakBonus: number;
  penaltyDeduction: number;
  finalScore: number;
} {
  const baseScore = 500;
  const hiddenRatio = Math.max(0, (totalTiles - revealedTilesCount) / totalTiles);
  
  // Up to +500 for low reveal ratio
  const mysteryBonus = Math.round(hiddenRatio * 500);

  // Speed bonus: up to +200 if solved in under 20 seconds
  const speedBonus = Math.max(0, Math.round(Math.max(0, 30 - timeSecondsTaken) * 6.6));

  // Wrong guess penalty: -40 per wrong guess
  const penaltyDeduction = wrongGuessesCount * 40;

  // Streak multiplier: 5% extra per streak point (up to 50%)
  const streakMultiplier = Math.min(0.5, streak * 0.05);
  const rawScore = Math.max(100, baseScore + mysteryBonus + speedBonus - penaltyDeduction);
  const streakBonus = Math.round(rawScore * streakMultiplier);

  const finalScore = rawScore + streakBonus;

  return {
    baseScore,
    mysteryBonus,
    speedBonus,
    streakBonus,
    penaltyDeduction,
    finalScore,
  };
}

export const INITIAL_PLAYER_STATS: PlayerStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  maxStreak: 0,
  totalScore: 0,
  bestScore: 0,
  perfectGuesses: 0,
  tilesRevealedAverage: 0,
  categoryStats: {},
  recentResults: [],
  unlockedBadges: [],
};

export const BADGES = [
  { id: 'first_win', name: 'First Discovery', desc: 'Successfully guess your first image', icon: 'Sparkles' },
  { id: 'eagle_eye', name: 'Eagle Eye', desc: 'Solve an image with 25% or less revealed', icon: 'Eye' },
  { id: 'speed_demon', name: 'Speed Demon', desc: 'Solve an image in under 8 seconds', icon: 'Zap' },
  { id: 'streak_3', name: 'On Fire', desc: 'Reach a streak of 3 wins in a row', icon: 'Flame' },
  { id: 'streak_10', name: 'Unstoppable', desc: 'Reach a streak of 10 wins in a row', icon: 'Trophy' },
  { id: 'expert_solver', name: 'Master Mind', desc: 'Solve a puzzle on Expert 6×6 Grid difficulty', icon: 'Crown' },
  { id: 'perfectionist', name: 'Zero Mistake', desc: 'Solve a puzzle with 0 wrong guesses', icon: 'Target' },
];

export function checkNewBadges(
  stats: PlayerStats,
  currentRound: {
    won: boolean;
    revealedPercent: number;
    timeTaken: number;
    wrongGuesses: number;
    difficulty: string;
  }
): string[] {
  const newBadges: string[] = [];
  const current = new Set(stats.unlockedBadges);

  if (currentRound.won) {
    if (!current.has('first_win')) newBadges.push('first_win');
    if (currentRound.revealedPercent <= 25 && !current.has('eagle_eye')) newBadges.push('eagle_eye');
    if (currentRound.timeTaken <= 8 && !current.has('speed_demon')) newBadges.push('speed_demon');
    if (currentRound.wrongGuesses === 0 && !current.has('perfectionist')) newBadges.push('perfectionist');
    if (currentRound.difficulty === 'expert' && !current.has('expert_solver')) newBadges.push('expert_solver');
    if (stats.currentStreak + 1 >= 3 && !current.has('streak_3')) newBadges.push('streak_3');
    if (stats.currentStreak + 1 >= 10 && !current.has('streak_10')) newBadges.push('streak_10');
  }

  return newBadges;
}
