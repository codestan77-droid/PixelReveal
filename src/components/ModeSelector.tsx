import React from 'react';
import { GameMode } from '../types';
import { CATEGORIES } from '../data/puzzles';
import { Sparkles, Calendar, Zap, Coffee, Grid } from 'lucide-react';

interface ModeSelectorProps {
  currentMode: GameMode;
  selectedCategory: string;
  onSelectMode: (mode: GameMode) => void;
  onSelectCategory: (category: string) => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  currentMode,
  selectedCategory,
  onSelectMode,
  onSelectCategory,
}) => {
  return (
    <div className="w-full max-w-xl mx-auto my-2 flex flex-col gap-2">
      {/* Primary Game Mode Pills */}
      <div className="w-full flex items-center justify-center gap-1.5 p-1 bg-slate-900/70 border border-slate-800 rounded-2xl overflow-x-auto">
        <button
          id="mode-classic-btn"
          onClick={() => onSelectMode('classic')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            currentMode === 'classic'
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Classic</span>
        </button>

        <button
          id="mode-category-btn"
          onClick={() => onSelectMode('category')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            currentMode === 'category'
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span>Categories</span>
        </button>

        <button
          id="mode-daily-btn"
          onClick={() => onSelectMode('daily')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            currentMode === 'daily'
              ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md shadow-amber-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 text-amber-300" />
          <span>Daily Mystery</span>
        </button>

        <button
          id="mode-zen-btn"
          onClick={() => onSelectMode('zen')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            currentMode === 'zen'
              ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Coffee className="w-3.5 h-3.5" />
          <span>Zen (No Timer)</span>
        </button>
      </div>

      {/* Category Horizontal Filter Bar (Visible when in Category Mode) */}
      {currentMode === 'category' && (
        <div className="w-full flex items-center gap-1.5 overflow-x-auto pb-1 px-1 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`cat-filter-${cat.id}`}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap border transition-all ${
                  isSelected
                    ? 'bg-indigo-950/80 text-indigo-300 border-indigo-500 shadow-sm'
                    : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
