import React from 'react';
import { motion } from 'motion/react';
import { X, HelpCircle, Clock, AlertTriangle, Lightbulb, Zap, Trophy, Grid } from 'lucide-react';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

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
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">How To Play</h3>
              <p className="text-xs text-slate-400">Rules, reveals, and scoring guide</p>
            </div>
          </div>

          <button
            id="close-help-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto text-xs text-slate-300">
          {/* Rule 1 */}
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 shrink-0">
              <Grid className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm mb-0.5">1. The Blurred Grid</h4>
              <p className="text-slate-400 leading-relaxed">
                The target picture starts completely covered under a grid of opaque, heavily blurred tiles. Your mission is to recognize and guess the subject!
              </p>
            </div>
          </div>

          {/* Rule 2 */}
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm mb-0.5">2. Progressive Reveals Over Time</h4>
              <p className="text-slate-400 leading-relaxed">
                Every few seconds, a hidden tile automatically dissolves away, revealing more of the underlying photo.
              </p>
            </div>
          </div>

          {/* Rule 3 */}
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm mb-0.5">3. Wrong Guess Penalty</h4>
              <p className="text-slate-400 leading-relaxed">
                Every incorrect guess immediately penalizes your score and unlocks additional tiles, forcing the picture open faster.
              </p>
            </div>
          </div>

          {/* Rule 4 */}
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm mb-0.5">4. Score & Mystery Bonuses</h4>
              <p className="text-slate-400 leading-relaxed">
                The fewer tiles uncovered when you guess correctly, the higher your Mystery Bonus! Keep your win streak alive to stack score multipliers.
              </p>
            </div>
          </div>

          {/* Powerups summary */}
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <h4 className="font-bold text-white text-sm mb-2 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Available Power-Ups</span>
            </h4>
            <div className="space-y-1.5 text-slate-400">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-amber-300">💡 Clue:</span>
                <span>Unlocks a trivia riddle describing the subject.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-amber-300">⚡ Sonar Peek:</span>
                <span>Momentarily clears one chosen tile for 1.5 seconds.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-amber-300">🔤 Letter Bank / Multi-Choice:</span>
                <span>Switch guess modes anytime for mobile or casual play!</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-colors"
          >
            Got It, Let's Play!
          </button>
        </div>
      </motion.div>
    </div>
  );
};
