import React from 'react';
import { Sparkles, Flame, Volume2, VolumeX, BarChart2, HelpCircle, PlusCircle, Layers, RefreshCw } from 'lucide-react';
import { GameMode, DifficultyLevel } from '../types';
import { DIFFICULTY_CONFIGS } from '../data/puzzles';

interface HeaderProps {
  score: number;
  streak: number;
  mode: GameMode;
  difficulty: DifficultyLevel;
  soundMuted: boolean;
  onToggleSound: () => void;
  onOpenStats: () => void;
  onOpenHelp: () => void;
  onOpenCustom: () => void;
  onChangeMode: (mode: GameMode) => void;
  onChangeDifficulty: (diff: DifficultyLevel) => void;
  onRestartCurrent: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  score,
  streak,
  mode,
  difficulty,
  soundMuted,
  onToggleSound,
  onOpenStats,
  onOpenHelp,
  onOpenCustom,
  onChangeMode,
  onChangeDifficulty,
  onRestartCurrent,
}) => {
  return (
    <header className="w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-30 px-4 py-3">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 p-[2px] shadow-lg shadow-rose-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                PixelReveal
              </h1>
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Guess The Image
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              De-blur and guess before time runs out!
            </p>
          </div>
        </div>

        {/* Stats Pills: Score & Streak */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div
            id="streak-badge"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all ${
              streak > 0
                ? 'bg-amber-950/40 border-amber-500/40 text-amber-300 shadow-sm shadow-amber-500/10'
                : 'bg-slate-800/60 border-slate-700/60 text-slate-400'
            }`}
          >
            <Flame className={`w-4 h-4 ${streak > 0 ? 'text-amber-400 fill-amber-400 animate-pulse' : 'text-slate-500'}`} />
            <span className="text-xs font-semibold">
              {streak} <span className="hidden sm:inline font-normal text-slate-400">{streak === 1 ? 'Streak' : 'Streaks'}</span>
            </span>
          </div>

          <div
            id="score-badge"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200"
          >
            <span className="text-xs text-slate-400">Score:</span>
            <span className="text-sm font-bold text-emerald-400">{score.toLocaleString()}</span>
          </div>
        </div>

        {/* Action Controls & Modal Triggers */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Difficulty Dropdown */}
          <div className="relative">
            <select
              id="difficulty-select"
              value={difficulty}
              onChange={(e) => onChangeDifficulty(e.target.value as DifficultyLevel)}
              className="bg-slate-800 text-xs font-medium text-slate-200 border border-slate-700 rounded-xl px-2.5 py-1.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:bg-slate-750 transition-colors"
              title="Change Grid Difficulty"
            >
              {(Object.keys(DIFFICULTY_CONFIGS) as DifficultyLevel[]).map((d) => (
                <option key={d} value={d}>
                  {DIFFICULTY_CONFIGS[d].label}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Restart Round */}
          <button
            id="restart-round-btn"
            onClick={onRestartCurrent}
            title="Restart current image"
            className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Custom Image / Add Your Own */}
          <button
            id="custom-game-btn"
            onClick={onOpenCustom}
            title="Create Custom Guess Challenge"
            className="p-2 rounded-xl text-slate-300 hover:text-amber-300 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-colors flex items-center gap-1 text-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden md:inline font-medium">Custom</span>
          </button>

          {/* Sound Mute Toggle */}
          <button
            id="sound-toggle-btn"
            onClick={onToggleSound}
            title={soundMuted ? 'Unmute audio' : 'Mute audio'}
            className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            {soundMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          {/* Stats Button */}
          <button
            id="stats-modal-btn"
            onClick={onOpenStats}
            title="View Statistics & Badges"
            className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            <BarChart2 className="w-4 h-4 text-indigo-400" />
          </button>

          {/* Help / Instructions Button */}
          <button
            id="help-modal-btn"
            onClick={onOpenHelp}
            title="How to Play"
            className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-amber-400" />
          </button>
        </div>
      </div>
    </header>
  );
};
