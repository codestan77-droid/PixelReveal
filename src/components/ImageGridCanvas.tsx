import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, Clock, HelpCircle, Sparkles, AlertCircle, Zap } from 'lucide-react';
import { PuzzleItem, DifficultyLevel, GridConfig, GameStatus } from '../types';

interface ImageGridCanvasProps {
  puzzle: PuzzleItem;
  gridConfig: GridConfig;
  revealedTiles: Set<number>;
  peekedTile: number | null;
  gameStatus: GameStatus;
  timerProgress: number; // 0 to 100% until next tile reveal
  timeRemainingSeconds: number;
  totalTimeElapsed: number;
  onTileClick?: (index: number) => void;
  isPeekModeActive?: boolean;
}

export const ImageGridCanvas: React.FC<ImageGridCanvasProps> = ({
  puzzle,
  gridConfig,
  revealedTiles,
  peekedTile,
  gameStatus,
  timerProgress,
  timeRemainingSeconds,
  totalTimeElapsed,
  onTileClick,
  isPeekModeActive,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { rows, cols, totalTiles } = gridConfig;
  const isFinished = gameStatus === 'won' || gameStatus === 'lost';
  const revealedCount = isFinished ? totalTiles : revealedTiles.size;
  const percentRevealed = Math.round((revealedCount / totalTiles) * 100);

  // Reset loading states when puzzle changes
  React.useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
  }, [puzzle.id, puzzle.imageUrl]);

  // Overall progressive blur: starts at 24px blur and reduces as tiles uncover
  const globalBlur = isFinished ? 0 : Math.max(0, Math.round(16 * (1 - revealedCount / totalTiles)));

  return (
    <div className="w-full flex flex-col items-center">
      {/* Top Status Bar with Timer and Reveal Stats */}
      <div className="w-full max-w-xl flex items-center justify-between mb-2.5 px-1 text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 font-mono text-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>{totalTimeElapsed}s elapsed</span>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 font-medium text-slate-300">
            <Eye className="w-3.5 h-3.5 text-indigo-400" />
            <span>{revealedCount}/{totalTiles} Tiles ({percentRevealed}%)</span>
          </div>
        </div>

        {/* Auto-reveal countdown progress indicator */}
        {gameStatus === 'playing' && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 hidden sm:inline">Next reveal in:</span>
            <span className="font-mono text-xs font-semibold text-rose-400">{timeRemainingSeconds.toFixed(1)}s</span>
          </div>
        )}
      </div>

      {/* Auto-Reveal Timer Progress Bar */}
      {gameStatus === 'playing' && (
        <div className="w-full max-w-xl h-1.5 bg-slate-800 rounded-full overflow-hidden mb-3 border border-slate-700/60 shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-500 transition-all duration-100 ease-linear rounded-full"
            style={{ width: `${Math.min(100, Math.max(0, timerProgress))}%` }}
          />
        </div>
      )}

      {/* Main Image Stage Container */}
      <div
        id="puzzle-image-stage"
        className={`relative w-full max-w-xl aspect-square sm:aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border-2 transition-all duration-500 select-none ${
          gameStatus === 'won'
            ? 'border-emerald-500/80 shadow-emerald-500/20 ring-4 ring-emerald-500/20'
            : gameStatus === 'lost'
            ? 'border-rose-500/80 shadow-rose-500/20'
            : 'border-slate-700/80 shadow-black/60'
        } bg-slate-950`}
      >
        {/* The Base Clear Image */}
        <img
          src={puzzle.imageUrl}
          alt="Guess Target"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageError(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            filter: globalBlur > 0 ? `blur(${globalBlur}px)` : 'none',
            transform: isFinished ? 'scale(1.02)' : 'scale(1)',
          }}
          loading="eager"
          referrerPolicy="no-referrer"
        />

        {/* Loading placeholder spinner before image caches */}
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900 animate-pulse">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-500/30 border-t-indigo-400 animate-spin" />
          </div>
        )}

        {/* Error placeholder fallback */}
        {imageError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 text-slate-400 p-4 text-center">
            <AlertCircle className="w-8 h-8 text-amber-400 mb-2" />
            <p className="text-sm font-medium">Image preview unavailable</p>
          </div>
        )}

        {/* Heavy Blur Backdrop Layer underneath unrevealed tiles */}
        {!isFinished && (
          <div
            className="absolute inset-0 backdrop-blur-2xl pointer-events-none transition-opacity duration-500"
            style={{
              opacity: Math.max(0.15, 1 - (revealedCount / totalTiles)),
            }}
          />
        )}

        {/* The Overlay Tile Grid */}
        <div
          className="absolute inset-0 grid gap-1 sm:gap-1.5 p-1 sm:p-1.5"
          style={{
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: totalTiles }).map((_, index) => {
            const isRevealed = isFinished || revealedTiles.has(index);
            const isPeeked = peekedTile === index;

            return (
              <div
                key={index}
                id={`tile-${index}`}
                onClick={() => {
                  if (onTileClick && !isRevealed) {
                    onTileClick(index);
                  }
                }}
                className={`relative w-full h-full rounded-lg overflow-hidden transition-all duration-300 ${
                  !isRevealed && isPeekModeActive
                    ? 'cursor-pointer hover:ring-2 hover:ring-amber-400 hover:scale-[1.02]'
                    : ''
                }`}
              >
                <AnimatePresence mode="wait">
                  {!isRevealed && !isPeeked && (
                    <motion.div
                      key={`hidden-${index}`}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{
                        opacity: 0,
                        scale: 0.8,
                        rotateY: 90,
                        transition: { duration: 0.35, ease: 'easeInOut' },
                      }}
                      className="w-full h-full bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 flex flex-col items-center justify-center text-slate-500 group transition-colors shadow-sm"
                    >
                      {/* Subtle tile pattern / index marker */}
                      <span className="text-[10px] sm:text-xs font-mono font-medium text-slate-500/80 group-hover:text-slate-300 transition-colors">
                        #{index + 1}
                      </span>
                    </motion.div>
                  )}

                  {/* Sonar Peek Hologram Effect when peek power-up is active */}
                  {isPeeked && (
                    <motion.div
                      key={`peek-${index}`}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="absolute inset-0 border-2 border-amber-400 bg-amber-400/10 rounded-lg pointer-events-none flex items-center justify-center"
                    >
                      <Zap className="w-5 h-5 text-amber-300 animate-bounce" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Peek mode banner instruction overlay */}
        {isPeekModeActive && gameStatus === 'playing' && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded-full bg-amber-500 text-slate-950 text-xs font-bold shadow-lg animate-pulse flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 fill-slate-950" />
            Click any tile to briefly peek!
          </div>
        )}

        {/* Win/Loss Badge Banner */}
        {gameStatus === 'won' && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl bg-emerald-500/95 text-slate-950 font-bold text-sm shadow-xl flex items-center gap-2 backdrop-blur-md"
          >
            <Sparkles className="w-4 h-4 fill-slate-950" />
            <span>SOLVED: {puzzle.title}</span>
          </motion.div>
        )}

        {gameStatus === 'lost' && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl bg-rose-500/95 text-white font-bold text-sm shadow-xl flex items-center gap-2 backdrop-blur-md"
          >
            <AlertCircle className="w-4 h-4 text-white" />
            <span>Revealed: {puzzle.title}</span>
          </motion.div>
        )}
      </div>
    </div>
  );
};
