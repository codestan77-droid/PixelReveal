import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { ImageGridCanvas } from './components/ImageGridCanvas';
import { GuessInput } from './components/GuessInput';
import { PowerupsAndClues } from './components/PowerupsAndClues';
import { ModeSelector } from './components/ModeSelector';
import { RoundEndModal } from './components/RoundEndModal';
import { StatsModal } from './components/StatsModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { CustomGameModal } from './components/CustomGameModal';

import {
  DifficultyLevel,
  GameMode,
  GameStatus,
  PuzzleItem,
  GuessAttempt,
  PlayerStats,
} from './types';
import { PUZZLES, DIFFICULTY_CONFIGS, getDailyPuzzle } from './data/puzzles';
import { sounds } from './utils/audio';
import {
  evaluateGuess,
  calculateRoundScore,
  INITIAL_PLAYER_STATS,
  checkNewBadges,
} from './utils/gameLogic';

export default function App() {
  // Game Configuration State
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  const [mode, setMode] = useState<GameMode>('classic');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [soundMuted, setSoundMuted] = useState<boolean>(false);

  // Active Puzzle & Grid State
  const [activePuzzleList, setActivePuzzleList] = useState<PuzzleItem[]>(PUZZLES);
  const [currentPuzzleIndex, setCurrentPuzzleIndex] = useState<number>(0);
  const [currentPuzzle, setCurrentPuzzle] = useState<PuzzleItem>(PUZZLES[0]);
  const [gameStatus, setGameStatus] = useState<GameStatus>('playing');

  // Revealed Tiles
  const [revealedTiles, setRevealedTiles] = useState<Set<number>>(new Set());
  const [peekedTile, setPeekedTile] = useState<number | null>(null);
  const [isPeekModeActive, setIsPeekModeActive] = useState<boolean>(false);
  const [sonarPeeksLeft, setSonarPeeksLeft] = useState<number>(2);
  const [hintRevealed, setHintRevealed] = useState<boolean>(false);

  // Time & Reveal Intervals
  const [timerProgress, setTimerProgress] = useState<number>(0);
  const [timeRemainingInInterval, setTimeRemainingInInterval] = useState<number>(
    DIFFICULTY_CONFIGS[difficulty].timerIntervalSeconds
  );
  const [totalTimeElapsed, setTotalTimeElapsed] = useState<number>(0);

  // Guesses and Feedback
  const [guessHistory, setGuessHistory] = useState<GuessAttempt[]>([]);
  const [feedback, setFeedback] = useState<{
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
  } | null>(null);

  // Scoring & Stats
  const [sessionScore, setSessionScore] = useState<number>(0);
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [playerStats, setPlayerStats] = useState<PlayerStats>(INITIAL_PLAYER_STATS);
  const [scoreBreakdown, setScoreBreakdown] = useState<any>(null);
  const [newBadges, setNewBadges] = useState<string[]>([]);

  // Modals
  const [isRoundEndOpen, setIsRoundEndOpen] = useState<boolean>(false);
  const [isStatsOpen, setIsStatsOpen] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isCustomOpen, setIsCustomOpen] = useState<boolean>(false);

  const gridConfig = DIFFICULTY_CONFIGS[difficulty];
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const elapsedTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load Saved Stats & Audio Settings from LocalStorage
  useEffect(() => {
    try {
      const savedStats = localStorage.getItem('pixelreveal_stats');
      if (savedStats) {
        setPlayerStats(JSON.parse(savedStats));
      }
      const savedSound = localStorage.getItem('pixelreveal_sound_muted');
      if (savedSound) {
        const isMuted = savedSound === 'true';
        setSoundMuted(isMuted);
        sounds.setMuted(isMuted);
      }
    } catch {
      // Ignored
    }
  }, []);

  // Save Stats
  const saveStats = (newStats: PlayerStats) => {
    setPlayerStats(newStats);
    try {
      localStorage.setItem('pixelreveal_stats', JSON.stringify(newStats));
    } catch {
      // Ignored
    }
  };

  // Helper to reveal random unrevealed tiles
  const revealRandomTiles = useCallback(
    (count: number, currentRevealed: Set<number>, total: number): Set<number> => {
      const unrevealed: number[] = [];
      for (let i = 0; i < total; i++) {
        if (!currentRevealed.has(i)) {
          unrevealed.push(i);
        }
      }

      if (unrevealed.length === 0) return currentRevealed;

      const nextSet = new Set(currentRevealed);
      const shuffled = [...unrevealed].sort(() => 0.5 - Math.random());
      const toReveal = shuffled.slice(0, count);

      toReveal.forEach((idx) => {
        nextSet.add(idx);
      });

      sounds.playTileReveal();
      return nextSet;
    },
    []
  );

  // Initialize or Reset a Puzzle Round
  const startRound = useCallback(
    (puzzleToPlay: PuzzleItem) => {
      setCurrentPuzzle(puzzleToPlay);
      setRevealedTiles(new Set());
      setPeekedTile(null);
      setIsPeekModeActive(false);
      setSonarPeeksLeft(2);
      setHintRevealed(false);
      setGuessHistory([]);
      setFeedback(null);
      setScoreBreakdown(null);
      setNewBadges([]);
      setIsRoundEndOpen(false);
      setTotalTimeElapsed(0);
      setTimeRemainingInInterval(gridConfig.timerIntervalSeconds);
      setTimerProgress(0);
      setGameStatus('playing');
    },
    [gridConfig.timerIntervalSeconds]
  );

  // Setup list of puzzles based on Mode and Category
  useEffect(() => {
    let list = [...PUZZLES];
    if (mode === 'category' && selectedCategory !== 'all') {
      list = PUZZLES.filter((p) => p.category === selectedCategory);
    } else if (mode === 'daily') {
      const daily = getDailyPuzzle();
      list = [daily];
    }
    setActivePuzzleList(list);
    setCurrentPuzzleIndex(0);
    if (list.length > 0) {
      startRound(list[0]);
    }
  }, [mode, selectedCategory, startRound]);

  // Main Countdown Timer for Automatic Progressive Tile Reveal
  useEffect(() => {
    if (gameStatus !== 'playing' || mode === 'zen') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const intervalStepMs = 50;
    const totalStepMs = gridConfig.timerIntervalSeconds * 1000;

    timerRef.current = setInterval(() => {
      setTimeRemainingInInterval((prev) => {
        const next = Math.max(0, prev - intervalStepMs / 1000);
        const progress = ((gridConfig.timerIntervalSeconds - next) / gridConfig.timerIntervalSeconds) * 100;
        setTimerProgress(progress);

        if (next <= 0) {
          // Trigger Auto Reveal of 1 tile
          setRevealedTiles((prevRevealed) => {
            const updated = revealRandomTiles(1, prevRevealed, gridConfig.totalTiles);
            // If all tiles are revealed, game is lost
            if (updated.size >= gridConfig.totalTiles) {
              setGameStatus('lost');
              sounds.playWrong();
              setIsRoundEndOpen(true);
              // Reset Streak
              setCurrentStreak(0);
              // Update stats
              const updatedStats: PlayerStats = {
                ...playerStats,
                gamesPlayed: playerStats.gamesPlayed + 1,
                currentStreak: 0,
                recentResults: [
                  ...playerStats.recentResults,
                  {
                    puzzleTitle: currentPuzzle.title,
                    won: false,
                    score: 0,
                    revealedPercent: 100,
                    date: new Date().toLocaleDateString(),
                  },
                ],
              };
              saveStats(updatedStats);
            }
            return updated;
          });
          return gridConfig.timerIntervalSeconds;
        }
        return next;
      });
    }, intervalStepMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus, mode, gridConfig, revealRandomTiles, playerStats, currentPuzzle]);

  // Total elapsed seconds timer
  useEffect(() => {
    if (gameStatus !== 'playing') {
      if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
      return;
    }

    elapsedTimerRef.current = setInterval(() => {
      setTotalTimeElapsed((t) => t + 1);
    }, 1000);

    return () => {
      if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
    };
  }, [gameStatus]);

  // Handle User Guess Submission
  const handleGuessSubmit = (guessText: string) => {
    if (gameStatus !== 'playing') return;

    const evaluation = evaluateGuess(guessText, currentPuzzle);
    const newAttempt: GuessAttempt = {
      id: `guess-${Date.now()}`,
      text: guessText,
      isCorrect: evaluation.isCorrect,
      timestamp: Date.now(),
      tilesRevealedAtGuess: revealedTiles.size,
    };

    setGuessHistory((prev) => [newAttempt, ...prev]);

    if (evaluation.isCorrect) {
      // VICTORY!
      setGameStatus('won');
      const newStreak = currentStreak + 1;
      setCurrentStreak(newStreak);
      sounds.playCorrect(newStreak);

      // Confetti burst
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#ec4899', '#f59e0b', '#10b981'],
      });

      // Calculate score breakdown
      const wrongCount = guessHistory.filter((g) => !g.isCorrect).length;
      const breakdown = calculateRoundScore(
        gridConfig.totalTiles,
        revealedTiles.size,
        wrongCount,
        totalTimeElapsed,
        newStreak
      );
      setScoreBreakdown(breakdown);
      setSessionScore((s) => s + breakdown.finalScore);

      // Reveal all tiles completely
      const allRevealed = new Set<number>();
      for (let i = 0; i < gridConfig.totalTiles; i++) allRevealed.add(i);
      setRevealedTiles(allRevealed);

      // Check Badges
      const revealedPct = Math.round((revealedTiles.size / gridConfig.totalTiles) * 100);
      const earnedBadges = checkNewBadges(playerStats, {
        won: true,
        revealedPercent: revealedPct,
        timeTaken: totalTimeElapsed,
        wrongGuesses: wrongCount,
        difficulty,
      });
      setNewBadges(earnedBadges);

      // Update Player Lifetime Stats
      const updatedStats: PlayerStats = {
        ...playerStats,
        gamesPlayed: playerStats.gamesPlayed + 1,
        gamesWon: playerStats.gamesWon + 1,
        currentStreak: newStreak,
        maxStreak: Math.max(playerStats.maxStreak, newStreak),
        totalScore: playerStats.totalScore + breakdown.finalScore,
        bestScore: Math.max(playerStats.bestScore, breakdown.finalScore),
        perfectGuesses: playerStats.perfectGuesses + (revealedPct <= 25 ? 1 : 0),
        unlockedBadges: Array.from(new Set([...playerStats.unlockedBadges, ...earnedBadges])),
        recentResults: [
          ...playerStats.recentResults,
          {
            puzzleTitle: currentPuzzle.title,
            won: true,
            score: breakdown.finalScore,
            revealedPercent: revealedPct,
            date: new Date().toLocaleDateString(),
          },
        ],
      };
      saveStats(updatedStats);

      setFeedback({
        message: evaluation.feedbackMessage,
        type: 'success',
      });

      setTimeout(() => {
        setIsRoundEndOpen(true);
      }, 700);
    } else {
      // INCORRECT GUESS!
      sounds.playWrong();
      setFeedback({
        message: evaluation.isClose
          ? evaluation.feedbackMessage
          : `Wrong guess! ${gridConfig.penaltyTilesOnWrong} penalty tiles revealed.`,
        type: evaluation.isClose ? 'warning' : 'error',
      });

      // Reveal penalty tiles immediately
      setRevealedTiles((prev) => {
        const next = revealRandomTiles(
          gridConfig.penaltyTilesOnWrong,
          prev,
          gridConfig.totalTiles
        );
        if (next.size >= gridConfig.totalTiles) {
          setGameStatus('lost');
          setIsRoundEndOpen(true);
          setCurrentStreak(0);
        }
        return next;
      });
    }
  };

  // Sonar Peek Trigger
  const handleTriggerSonarPeek = () => {
    if (sonarPeeksLeft <= 0 || gameStatus !== 'playing') return;
    setIsPeekModeActive(true);
    sounds.playSonar();
  };

  // Click on a tile while Sonar Peek is active
  const handleTileClick = (index: number) => {
    if (!isPeekModeActive || gameStatus !== 'playing' || revealedTiles.has(index)) return;
    setPeekedTile(index);
    setIsPeekModeActive(false);
    setSonarPeeksLeft((prev) => Math.max(0, prev - 1));
    sounds.playSonar();

    // Peek lasts 1.5s
    setTimeout(() => {
      setPeekedTile(null);
    }, 1500);
  };

  // Manual Reveal 1 Tile
  const handleManualRevealTile = () => {
    if (gameStatus !== 'playing') return;
    setRevealedTiles((prev) => revealRandomTiles(1, prev, gridConfig.totalTiles));
  };

  // Reveal Text Hint
  const handleRevealHint = () => {
    if (gameStatus !== 'playing') return;
    setHintRevealed(true);
    sounds.playTileReveal();
  };

  // Next Round / Puzzle
  const handleNextRound = () => {
    const nextIdx = (currentPuzzleIndex + 1) % activePuzzleList.length;
    setCurrentPuzzleIndex(nextIdx);
    startRound(activePuzzleList[nextIdx]);
  };

  // Replay Current Puzzle
  const handleReplay = () => {
    startRound(currentPuzzle);
  };

  // Give Up / Reveal Solution
  const handleGiveUp = () => {
    if (gameStatus !== 'playing') return;
    setGameStatus('lost');
    sounds.playWrong();
    const all = new Set<number>();
    for (let i = 0; i < gridConfig.totalTiles; i++) all.add(i);
    setRevealedTiles(all);
    setCurrentStreak(0);
    setIsRoundEndOpen(true);
  };

  // Toggle Audio Mute
  const handleToggleSound = () => {
    const isMuted = sounds.toggleMute();
    setSoundMuted(isMuted);
    localStorage.setItem('pixelreveal_sound_muted', String(isMuted));
  };

  // Share Score / Victory
  const handleShare = () => {
    const text = `🧩 I guessed the ${currentPuzzle.title} with only ${revealedTiles.size}/${gridConfig.totalTiles} tiles revealed on PixelReveal! Streak: ${currentStreak} 🔥`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      alert('Copied score to clipboard!');
    }
  };

  // Handle Custom Puzzle Addition
  const handleCreateCustomPuzzle = (puzzle: PuzzleItem) => {
    setActivePuzzleList([puzzle, ...activePuzzleList]);
    setCurrentPuzzleIndex(0);
    startRound(puzzle);
    setMode('custom');
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white pb-12">
      {/* Top Navigation Bar */}
      <Header
        score={sessionScore}
        streak={currentStreak}
        mode={mode}
        difficulty={difficulty}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
        onOpenStats={() => setIsStatsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenCustom={() => setIsCustomOpen(true)}
        onChangeMode={setMode}
        onChangeDifficulty={(d) => {
          setDifficulty(d);
          startRound(currentPuzzle);
        }}
        onRestartCurrent={handleReplay}
      />

      {/* Main Play Area */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-3 flex flex-col items-center">
        {/* Game Mode & Category Switcher */}
        <ModeSelector
          currentMode={mode}
          selectedCategory={selectedCategory}
          onSelectMode={setMode}
          onSelectCategory={setSelectedCategory}
        />

        {/* Central Blurred Tile Grid Stage */}
        <ImageGridCanvas
          puzzle={currentPuzzle}
          gridConfig={gridConfig}
          revealedTiles={revealedTiles}
          peekedTile={peekedTile}
          gameStatus={gameStatus}
          timerProgress={timerProgress}
          timeRemainingSeconds={timeRemainingInInterval}
          totalTimeElapsed={totalTimeElapsed}
          onTileClick={handleTileClick}
          isPeekModeActive={isPeekModeActive}
        />

        {/* Powerups and Clues Toolbar */}
        <PowerupsAndClues
          puzzle={currentPuzzle}
          gameStatus={gameStatus}
          hintRevealed={hintRevealed}
          onRevealHint={handleRevealHint}
          onTriggerSonarPeek={handleTriggerSonarPeek}
          onManualRevealTile={handleManualRevealTile}
          isPeekActive={isPeekModeActive}
          sonarPeeksLeft={sonarPeeksLeft}
        />

        {/* Dynamic Guessing Area (Text / Multi-Choice / Scramble Bank) */}
        <GuessInput
          puzzle={currentPuzzle}
          gameStatus={gameStatus}
          guessHistory={guessHistory}
          revealedCount={revealedTiles.size}
          totalTiles={gridConfig.totalTiles}
          onSubmitGuess={handleGuessSubmit}
          feedback={feedback}
          onGiveUp={handleGiveUp}
          allPuzzles={activePuzzleList}
        />
      </main>

      {/* Round End Modal (Celebration / Recap) */}
      <RoundEndModal
        isOpen={isRoundEndOpen}
        isWon={gameStatus === 'won'}
        puzzle={currentPuzzle}
        scoreBreakdown={scoreBreakdown}
        revealedCount={revealedTiles.size}
        totalTiles={gridConfig.totalTiles}
        timeSecondsTaken={totalTimeElapsed}
        currentStreak={currentStreak}
        newBadges={newBadges}
        onNextRound={handleNextRound}
        onReplay={handleReplay}
        onShare={handleShare}
      />

      {/* Statistics Modal */}
      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        stats={playerStats}
        onResetStats={() => saveStats(INITIAL_PLAYER_STATS)}
      />

      {/* How To Play Modal */}
      <HowToPlayModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      {/* Custom Puzzle Creator Modal */}
      <CustomGameModal
        isOpen={isCustomOpen}
        onClose={() => setIsCustomOpen(false)}
        onCreateCustomPuzzle={handleCreateCustomPuzzle}
      />
    </div>
  );
}
