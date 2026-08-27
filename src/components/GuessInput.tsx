import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, CheckCircle2, XCircle, HelpCircle, Lightbulb, Type, Grid3X3, KeyRound } from 'lucide-react';
import { PuzzleItem, GuessAttempt, GameStatus } from '../types';
import { generateLetterMask } from '../utils/gameLogic';

interface GuessInputProps {
  puzzle: PuzzleItem;
  gameStatus: GameStatus;
  guessHistory: GuessAttempt[];
  revealedCount: number;
  totalTiles: number;
  onSubmitGuess: (guessText: string) => void;
  feedback: { message: string; type: 'success' | 'error' | 'warning' | 'info' } | null;
  onGiveUp?: () => void;
  allPuzzles: PuzzleItem[];
}

export const GuessInput: React.FC<GuessInputProps> = ({
  puzzle,
  gameStatus,
  guessHistory,
  revealedCount,
  totalTiles,
  onSubmitGuess,
  feedback,
  onGiveUp,
  allPuzzles,
}) => {
  const [inputText, setInputText] = useState('');
  const [inputMode, setInputMode] = useState<'text' | 'choice' | 'scramble'>('text');
  const [isShaking, setIsShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scramble letters state
  const [scrambleBank, setScrambleBank] = useState<{ id: number; letter: string; used: boolean }[]>([]);
  const [scrambleSelected, setScrambleSelected] = useState<{ id: number; letter: string }[]>([]);

  // Multiple choice options state
  const [choiceOptions, setChoiceOptions] = useState<string[]>([]);

  // Focus input automatically when playing
  useEffect(() => {
    if (gameStatus === 'playing' && inputMode === 'text') {
      inputRef.current?.focus();
    }
  }, [gameStatus, inputMode, puzzle.id]);

  // Generate Multiple Choice and Scramble options when puzzle changes
  useEffect(() => {
    // 1. Multiple Choice Options (Correct + 3 random from same or other category)
    const otherPuzzles = allPuzzles.filter((p) => p.id !== puzzle.id);
    const sameCat = otherPuzzles.filter((p) => p.category === puzzle.category);
    const pool = sameCat.length >= 3 ? sameCat : otherPuzzles;
    const shuffled = [...pool].sort(() => 0.5 - Math.random()).slice(0, 3);
    const choices = [puzzle.title, ...shuffled.map((p) => p.title)].sort(() => 0.5 - Math.random());
    setChoiceOptions(choices);

    // 2. Scramble Letter Bank
    const letters = puzzle.title.toUpperCase().replace(/[^A-Z0-9]/g, '').split('');
    // Add 3-4 extra distractor letters
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const extraCount = Math.max(2, 8 - letters.length);
    for (let i = 0; i < extraCount; i++) {
      letters.push(alphabet[Math.floor(Math.random() * alphabet.length)]);
    }
    const randomized = letters
      .sort(() => 0.5 - Math.random())
      .map((letter, idx) => ({ id: idx, letter, used: false }));
    setScrambleBank(randomized);
    setScrambleSelected([]);
  }, [puzzle.id, allPuzzles]);

  // Shake trigger on wrong guess feedback
  useEffect(() => {
    if (feedback?.type === 'error') {
      setIsShaking(true);
      const t = setTimeout(() => setIsShaking(false), 500);
      return () => clearTimeout(t);
    }
  }, [feedback]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || gameStatus !== 'playing') return;
    onSubmitGuess(inputText);
    setInputText('');
  };

  const handleChoiceClick = (choice: string) => {
    if (gameStatus !== 'playing') return;
    onSubmitGuess(choice);
  };

  const handleScrambleLetterClick = (item: { id: number; letter: string; used: boolean }) => {
    if (item.used || gameStatus !== 'playing') return;
    setScrambleBank((prev) => prev.map((l) => (l.id === item.id ? { ...l, used: true } : l)));
    setScrambleSelected((prev) => [...prev, { id: item.id, letter: item.letter }]);
  };

  const handleRemoveScrambleLetter = (index: number) => {
    const item = scrambleSelected[index];
    if (!item || gameStatus !== 'playing') return;
    setScrambleSelected((prev) => prev.filter((_, i) => i !== index));
    setScrambleBank((prev) => prev.map((l) => (l.id === item.id ? { ...l, used: false } : l)));
  };

  const handleClearScramble = () => {
    setScrambleSelected([]);
    setScrambleBank((prev) => prev.map((l) => ({ ...l, used: false })));
  };

  const handleScrambleSubmit = () => {
    if (scrambleSelected.length === 0 || gameStatus !== 'playing') return;
    const word = scrambleSelected.map((s) => s.letter).join('');
    onSubmitGuess(word);
  };

  const percentRevealed = Math.round((revealedCount / totalTiles) * 100);
  const letterMask = generateLetterMask(puzzle.title, percentRevealed);

  return (
    <div className="w-full max-w-xl flex flex-col items-center mt-3">
      {/* Letter Mask Clue (Reveals structural hints as tiles uncover) */}
      <div className="w-full flex items-center justify-center py-2 px-3 mb-2 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <KeyRound className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="font-mono text-xs sm:text-sm font-semibold tracking-widest text-slate-200">
            {letterMask}
          </span>
          <span className="text-[10px] text-slate-500 hidden sm:inline">
            ({puzzle.title.replace(/\s+/g, '').length} letters)
          </span>
        </div>
      </div>

      {/* Mode Selection Tabs (Keyboard Text / Multiple Choice / Letter Bank) */}
      <div className="w-full flex items-center justify-between gap-1 mb-3 px-1">
        <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          <button
            id="tab-text-input"
            onClick={() => setInputMode('text')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              inputMode === 'text'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>Type Answer</span>
          </button>

          <button
            id="tab-choice-input"
            onClick={() => setInputMode('choice')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              inputMode === 'choice'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>Multiple Choice</span>
          </button>

          <button
            id="tab-scramble-input"
            onClick={() => setInputMode('scramble')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              inputMode === 'scramble'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Letter Bank</span>
          </button>
        </div>

        {/* Give Up / Reveal Button */}
        {gameStatus === 'playing' && onGiveUp && (
          <button
            id="give-up-btn"
            onClick={onGiveUp}
            className="text-[11px] text-slate-400 hover:text-rose-400 transition-colors px-2 py-1"
          >
            Reveal Solution
          </button>
        )}
      </div>

      {/* Input Controls Area */}
      <div className="w-full">
        {/* Mode 1: Standard Text Input */}
        {inputMode === 'text' && (
          <motion.form
            id="guess-form"
            onSubmit={handleFormSubmit}
            animate={isShaking ? { x: [-8, 8, -6, 6, -3, 3, 0] } : {}}
            transition={{ duration: 0.4 }}
            className="w-full flex items-center gap-2"
          >
            <div className="relative flex-1">
              <input
                ref={inputRef}
                id="guess-input-field"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={gameStatus !== 'playing'}
                placeholder={
                  gameStatus === 'playing'
                    ? 'Type what you see (e.g. Red Panda, Eiffel Tower)...'
                    : 'Round ended'
                }
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
                className="w-full bg-slate-900/90 border-2 border-slate-700 focus:border-indigo-500 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/20 transition-all shadow-inner disabled:opacity-50"
              />
            </div>

            <button
              id="submit-guess-btn"
              type="submit"
              disabled={gameStatus !== 'playing' || !inputText.trim()}
              className="px-5 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 active:scale-95 disabled:opacity-50 disabled:active:scale-100 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Guess</span>
              <Send className="w-4 h-4" />
            </button>
          </motion.form>
        )}

        {/* Mode 2: Multiple Choice Mode */}
        {inputMode === 'choice' && (
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2">
            {choiceOptions.map((option, idx) => (
              <button
                key={idx}
                id={`choice-btn-${idx}`}
                onClick={() => handleChoiceClick(option)}
                disabled={gameStatus !== 'playing'}
                className="w-full p-3 rounded-xl bg-slate-900/90 hover:bg-indigo-950/60 border border-slate-700 hover:border-indigo-500 text-slate-200 hover:text-white font-medium text-sm text-left transition-all active:scale-[0.98] flex items-center justify-between group disabled:opacity-50"
              >
                <span>{option}</span>
                <span className="w-5 h-5 rounded-full border border-slate-600 group-hover:border-indigo-400 flex items-center justify-center text-[10px] text-slate-400 group-hover:text-indigo-300">
                  {idx + 1}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Mode 3: Scramble Letter Bank */}
        {inputMode === 'scramble' && (
          <div className="w-full flex flex-col items-center gap-3 p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            {/* Selected Word Slots */}
            <div className="w-full min-h-12 flex flex-wrap items-center justify-center gap-1.5 p-2 bg-slate-950/80 rounded-lg border border-slate-800">
              {scrambleSelected.length === 0 && (
                <span className="text-xs text-slate-500">Click letters below to spell your guess</span>
              )}
              {scrambleSelected.map((item, index) => (
                <button
                  key={`${item.id}-${index}`}
                  onClick={() => handleRemoveScrambleLetter(index)}
                  className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-sm flex items-center justify-center shadow-md hover:bg-rose-600 transition-colors"
                >
                  {item.letter}
                </button>
              ))}
            </div>

            {/* Letter Bank Tiles */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {scrambleBank.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleScrambleLetterClick(item)}
                  disabled={item.used || gameStatus !== 'playing'}
                  className={`w-8 h-8 rounded-lg font-bold text-sm flex items-center justify-center transition-all ${
                    item.used
                      ? 'bg-slate-800/40 text-slate-600 border border-slate-800 cursor-not-allowed opacity-30'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-500 active:scale-95 shadow-sm'
                  }`}
                >
                  {item.letter}
                </button>
              ))}
            </div>

            {/* Scramble Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleClearScramble}
                disabled={scrambleSelected.length === 0}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors disabled:opacity-40"
              >
                Clear
              </button>
              <button
                onClick={handleScrambleSubmit}
                disabled={scrambleSelected.length === 0 || gameStatus !== 'playing'}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors disabled:opacity-40 flex items-center gap-1"
              >
                <span>Submit Guess</span>
                <Send className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Feedback Toast Alert */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`w-full mt-3 px-3.5 py-2.5 rounded-xl border flex items-center gap-2.5 text-xs font-medium shadow-md ${
              feedback.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                : feedback.type === 'warning'
                ? 'bg-amber-950/80 border-amber-500/50 text-amber-300'
                : feedback.type === 'error'
                ? 'bg-rose-950/80 border-rose-500/50 text-rose-300'
                : 'bg-slate-800/90 border-slate-700 text-slate-300'
            }`}
          >
            {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {feedback.type === 'warning' && <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />}
            {feedback.type === 'error' && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            <span>{feedback.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Previous Guesses Chips */}
      {guessHistory.length > 0 && (
        <div className="w-full mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-500">Previous guesses:</span>
          {guessHistory.map((g) => (
            <span
              key={g.id}
              className={`px-2 py-0.5 rounded-md text-[11px] font-mono border flex items-center gap-1 ${
                g.isCorrect
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-500/30 text-rose-300 line-through opacity-80'
              }`}
            >
              {g.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
