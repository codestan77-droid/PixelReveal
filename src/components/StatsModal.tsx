import React from 'react';
import { motion } from 'motion/react';
import { X, Trophy, Flame, Target, Award, Zap, Sparkles, CheckCircle2, History } from 'lucide-react';
import { PlayerStats } from '../types';
import { BADGES } from '../utils/gameLogic';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: PlayerStats;
  onResetStats: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  stats,
  onResetStats,
}) => {
  if (!isOpen) return null;

  const winRate = stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;
  const unlockedSet = new Set(stats.unlockedBadges);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col my-auto"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Player Records & Badges</h3>
              <p className="text-xs text-slate-400">Your image guessing achievements</p>
            </div>
          </div>

          <button
            id="close-stats-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col gap-5 max-h-[70vh] overflow-y-auto">
          {/* Key Metrics Bento */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col">
              <span className="text-[11px] text-slate-400">Total Played</span>
              <span className="text-xl font-bold text-white mt-1">{stats.gamesPlayed}</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col">
              <span className="text-[11px] text-slate-400">Win Rate</span>
              <span className="text-xl font-bold text-emerald-400 mt-1">{winRate}%</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col">
              <span className="text-[11px] text-slate-400">Current Streak</span>
              <span className="text-xl font-bold text-amber-400 mt-1">{stats.currentStreak} 🔥</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col">
              <span className="text-[11px] text-slate-400">Best Score</span>
              <span className="text-xl font-bold text-indigo-400 mt-1">{stats.bestScore.toLocaleString()}</span>
            </div>
          </div>

          {/* Badges & Milestones */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Milestone Badges ({stats.unlockedBadges.length}/{BADGES.length})</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {BADGES.map((badge) => {
                const isUnlocked = unlockedSet.has(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-3 rounded-xl border flex items-start gap-2.5 transition-all ${
                      isUnlocked
                        ? 'bg-amber-950/20 border-amber-500/40 text-slate-200'
                        : 'bg-slate-950/40 border-slate-800/80 text-slate-500 opacity-60'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isUnlocked ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-600'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <span className={`text-xs font-bold block ${isUnlocked ? 'text-amber-300' : 'text-slate-400'}`}>
                        {badge.name}
                      </span>
                      <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{badge.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent History */}
          {stats.recentResults.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <History className="w-4 h-4 text-indigo-400" />
                <span>Recent Solves</span>
              </h4>
              <div className="space-y-1.5">
                {stats.recentResults.slice(-5).reverse().map((res, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${res.won ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                      <span className="font-semibold text-slate-200">{res.puzzleTitle}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-400 font-mono">
                      <span>{res.revealedPercent}% revealed</span>
                      <span className="text-emerald-400 font-bold">+{res.score} pts</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex items-center justify-between">
          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all stats and streaks?')) {
                onResetStats();
              }
            }}
            className="text-xs text-rose-400 hover:text-rose-300 underline"
          >
            Reset Stats
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};
