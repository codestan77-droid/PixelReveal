import React from 'react';
import { motion } from 'motion/react';
import { Trophy, ArrowRight, RotateCcw, Share2, Sparkles, CheckCircle2, XCircle, Info, Award, Zap } from 'lucide-react';
import { PuzzleItem } from '../types';

interface RoundEndModalProps {
  isOpen: boolean;
  isWon: boolean;
  puzzle: PuzzleItem;
  scoreBreakdown: {
    baseScore: number;
    mysteryBonus: number;
    speedBonus: number;
    streakBonus: number;
    penaltyDeduction: number;
    finalScore: number;
  } | null;
  revealedCount: number;
  totalTiles: number;
  timeSecondsTaken: number;
  currentStreak: number;
  newBadges: string[];
  onNextRound: () => void;
  onReplay: () => void;
  onShare: () => void;
}

export const RoundEndModal: React.FC<RoundEndModalProps> = ({
  isOpen,
  isWon,
  puzzle,
  scoreBreakdown,
  revealedCount,
  totalTiles,
  timeSecondsTaken,
  currentStreak,
  newBadges,
  onNextRound,
  onReplay,
  onShare,
}) => {
  if (!isOpen) return null;

  const percentRevealed = Math.round((revealedCount / totalTiles) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col my-auto"
      >
        {/* Header Hero Banner */}
        <div
          className={`w-full p-6 text-center relative overflow-hidden ${
            isWon
              ? 'bg-gradient-to-b from-emerald-950/80 via-emerald-900/40 to-slate-900'
              : 'bg-gradient-to-b from-rose-950/80 via-rose-900/40 to-slate-900'
          }`}
        >
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center shadow-xl border border-white/10 bg-slate-950/80">
            {isWon ? (
              <Trophy className="w-8 h-8 text-amber-400 animate-bounce" />
            ) : (
              <XCircle className="w-8 h-8 text-rose-400" />
            )}
          </div>

          <h2 className="text-2xl font-black text-white tracking-tight">
            {isWon ? 'Spectacular Guess!' : 'Puzzle Revealed!'}
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            The target image was <span className="font-bold text-amber-300 text-sm">{puzzle.title}</span>
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 pt-2 flex flex-col gap-4">
          {/* Full Unblurred Target Image Preview */}
          <div className="w-full h-44 rounded-2xl overflow-hidden relative border border-slate-700/80 shadow-md group">
            <img
              src={puzzle.imageUrl}
              alt={puzzle.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-3">
              <span className="text-xs font-semibold text-white drop-shadow-md">
                {puzzle.title}
              </span>
            </div>
          </div>

          {/* New Badges Notification */}
          {newBadges.length > 0 && (
            <div className="w-full p-3 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center gap-3">
              <Award className="w-6 h-6 text-amber-400 shrink-0" />
              <div>
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">
                  New Badge Unlocked!
                </span>
                <span className="text-xs text-slate-200">
                  You earned {newBadges.length} new milestone {newBadges.length === 1 ? 'badge' : 'badges'}!
                </span>
              </div>
            </div>
          )}

          {/* Score & Metrics Breakdown (If won) */}
          {isWon && scoreBreakdown && (
            <div className="w-full bg-slate-950/60 rounded-2xl p-4 border border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                <span className="text-xs font-medium text-slate-400">Round Score</span>
                <span className="text-xl font-extrabold text-emerald-400">
                  +{scoreBreakdown.finalScore.toLocaleString()} pts
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-slate-800/80">
                  <span className="text-slate-400">Time Taken</span>
                  <span className="font-mono font-semibold text-slate-200">{timeSecondsTaken}s</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-slate-800/80">
                  <span className="text-slate-400">Revealed</span>
                  <span className="font-mono font-semibold text-indigo-300">
                    {revealedCount}/{totalTiles} ({percentRevealed}%)
                  </span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-slate-800/80">
                  <span className="text-slate-400">Mystery Bonus</span>
                  <span className="font-mono font-semibold text-emerald-400">
                    +{scoreBreakdown.mysteryBonus}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-slate-800/80">
                  <span className="text-slate-400">Streak Multiplier</span>
                  <span className="font-mono font-semibold text-amber-400">
                    +{scoreBreakdown.streakBonus} ({currentStreak}x)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Fascinating Fun Fact Box */}
          <div className="w-full p-3.5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-start gap-3 text-xs text-indigo-200">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-indigo-300 block mb-0.5">Did you know?</span>
              <p className="text-slate-300 leading-relaxed">{puzzle.funFact}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-2">
            <button
              id="replay-btn"
              onClick={onReplay}
              title="Replay this image"
              className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              id="share-btn"
              onClick={onShare}
              title="Share your score"
              className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors flex items-center gap-1.5 text-xs font-semibold"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>

            <button
              id="next-puzzle-btn"
              onClick={onNextRound}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 active:scale-95 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Next Image</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
