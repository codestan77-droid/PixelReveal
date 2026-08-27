export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

export interface GridConfig {
  rows: number;
  cols: number;
  totalTiles: number;
  timerIntervalSeconds: number;
  penaltyTilesOnWrong: number;
  label: string;
}

export type GameMode = 'classic' | 'category' | 'daily' | 'speedrun' | 'zen' | 'custom';

export type GameStatus = 'ready' | 'playing' | 'paused' | 'won' | 'lost';

export interface PuzzleItem {
  id: string;
  title: string;
  aliases: string[];
  category: 'animals' | 'landmarks' | 'food' | 'space' | 'nature' | 'vehicles' | 'objects' | 'art';
  hint: string;
  letterCountHint?: string;
  funFact: string;
  imageUrl: string;
  difficulty: DifficultyLevel;
  credit?: {
    photographer: string;
    source: string;
  };
}

export interface GuessAttempt {
  id: string;
  text: string;
  isCorrect: boolean;
  timestamp: number;
  tilesRevealedAtGuess: number;
  similarityScore?: number;
}

export interface PlayerStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  totalScore: number;
  bestScore: number;
  perfectGuesses: number; // guessed with < 25% revealed
  tilesRevealedAverage: number;
  categoryStats: Record<string, { played: number; won: number }>;
  recentResults: {
    puzzleTitle: string;
    won: boolean;
    score: number;
    revealedPercent: number;
    date: string;
  }[];
  unlockedBadges: string[];
}

export interface CustomPuzzleInput {
  title: string;
  aliases: string;
  category: string;
  hint: string;
  funFact: string;
  imageUrl: string;
}
