import React, { useState } from 'react';
import { Lightbulb, Zap, HelpCircle, Eye, Tag, Sparkles } from 'lucide-react';
import { PuzzleItem, GameStatus } from '../types';

interface PowerupsAndCluesProps {
  puzzle: PuzzleItem;
  gameStatus: GameStatus;
  hintRevealed: boolean;
  onRevealHint: () => void;
  onTriggerSonarPeek: () => void;
  onManualRevealTile: () => void;
  isPeekActive: boolean;
  sonarPeeksLeft: number;
}

export const PowerupsAndClues: React.FC<PowerupsAndCluesProps> = ({
  puzzle,
  gameStatus,
  hintRevealed,
  onRevealHint,
  onTriggerSonarPeek,
  onManualRevealTile,
  isPeekActive,
  sonarPeeksLeft,
}) => {
  const isPlaying = gameStatus === 'playing';

  return (
    <div className="w-full max-w-xl mt-3 flex flex-col gap-2">
      {/* Category and Powerups Row */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2">
        {/* Category Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
          <Tag className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-slate-400">Category:</span>
          <span className="font-semibold capitalize text-slate-200">{puzzle.category}</span>
        </div>

        {/* Powerups & Hints Buttons */}
        <div className="flex items-center gap-1.5">
          {/* Sonar Peek Powerup */}
          <button
            id="sonar-peek-btn"
            onClick={onTriggerSonarPeek}
            disabled={!isPlaying || sonarPeeksLeft <= 0 || isPeekActive}
            title="Temporarily peek through 1 tile"
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
              isPeekActive
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/30'
                : sonarPeeksLeft > 0 && isPlaying
                ? 'bg-slate-800/90 hover:bg-slate-750 text-amber-300 border-amber-500/40 hover:border-amber-400 active:scale-95'
                : 'bg-slate-900/50 text-slate-600 border-slate-800 cursor-not-allowed'
            }`}
          >
            <Zap className={`w-3.5 h-3.5 ${isPeekActive ? 'fill-slate-950' : 'text-amber-400'}`} />
            <span>Sonar Peek ({sonarPeeksLeft})</span>
          </button>

          {/* Reveal 1 Tile Manually */}
          <button
            id="manual-reveal-btn"
            onClick={onManualRevealTile}
            disabled={!isPlaying}
            title="Uncover 1 random tile (-50 mystery pts)"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/90 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 hover:border-slate-600 transition-all active:scale-95 disabled:opacity-40 disabled:active:scale-100 flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5 text-indigo-400" />
            <span>Reveal 1 Tile</span>
          </button>

          {/* Text Hint Clue Button */}
          <button
            id="reveal-hint-btn"
            onClick={onRevealHint}
            disabled={!isPlaying || hintRevealed}
            title="Read trivia clue"
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
              hintRevealed
                ? 'bg-amber-950/40 text-amber-400 border-amber-500/30'
                : isPlaying
                ? 'bg-slate-800/90 hover:bg-slate-750 text-slate-200 border-slate-700 hover:border-amber-500/40 active:scale-95'
                : 'bg-slate-900/50 text-slate-600 border-slate-800 cursor-not-allowed'
            }`}
          >
            <Lightbulb className={`w-3.5 h-3.5 ${hintRevealed ? 'text-amber-400 fill-amber-400' : 'text-slate-400'}`} />
            <span>{hintRevealed ? 'Clue Active' : 'Get Clue'}</span>
          </button>
        </div>
      </div>

      {/* Expanded Hint Box */}
      {hintRevealed && (
        <div
          id="clue-box"
          className="w-full p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2.5 animate-fadeIn"
        >
          <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-amber-300 block mb-0.5">Clue:</span>
            <p className="text-slate-300 leading-relaxed">{puzzle.hint}</p>
          </div>
        </div>
      )}
    </div>
  );
};
