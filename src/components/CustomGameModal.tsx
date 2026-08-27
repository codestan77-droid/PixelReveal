import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Image as ImageIcon, Sparkles, Upload, Link, Check, AlertCircle } from 'lucide-react';
import { PuzzleItem } from '../types';

interface CustomGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateCustomPuzzle: (puzzle: PuzzleItem) => void;
}

const SAMPLE_PRESETS = [
  {
    name: 'Chameleon',
    url: 'https://images.unsplash.com/photo-1568644396922-5c3bfae12521?auto=format&fit=crop&w=1200&q=80',
    title: 'Chameleon',
    hint: 'Color-changing reptile with independent eyes',
  },
  {
    name: 'Taj Mahal',
    url: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80',
    title: 'Taj Mahal',
    hint: 'White marble mausoleum in Agra, India',
  },
  {
    name: 'Astronaut',
    url: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1200&q=80',
    title: 'Astronaut',
    hint: 'A person trained for space exploration',
  },
];

export const CustomGameModal: React.FC<CustomGameModalProps> = ({
  isOpen,
  onClose,
  onCreateCustomPuzzle,
}) => {
  if (!isOpen) return null;

  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [hint, setHint] = useState('');
  const [funFact, setFunFact] = useState('');
  const [category, setCategory] = useState<'animals' | 'landmarks' | 'food' | 'space' | 'nature' | 'vehicles' | 'objects' | 'art'>('objects');
  const [error, setError] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(reader.result as string);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide the correct answer name.');
      return;
    }
    if (!imageUrl.trim()) {
      setError('Please provide an image URL or upload an image.');
      return;
    }

    const customPuzzle: PuzzleItem = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      aliases: [title.trim().toLowerCase()],
      category,
      hint: hint.trim() || `Look closely at the details of this ${category} image!`,
      funFact: funFact.trim() || `Custom mystery image challenge created by you!`,
      imageUrl: imageUrl.trim(),
      difficulty: 'medium',
      credit: { photographer: 'Custom Creation', source: 'User Upload' },
    };

    onCreateCustomPuzzle(customPuzzle);
    onClose();
  };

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
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Create Custom Puzzle</h3>
              <p className="text-xs text-slate-400">Upload an image or paste a link to test yourself or friends</p>
            </div>
          </div>

          <button
            id="close-custom-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title / Answer */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Target Answer (What players need to guess) *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Panda, Sydney Opera House, Pizza"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Image Source (URL or File Upload) */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Image URL or Upload *
            </label>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <label className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer flex items-center gap-1 shrink-0 font-medium">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Quick Sample Presets */}
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] text-slate-500">Quick Presets:</span>
              {SAMPLE_PRESETS.map((preset, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => {
                    setImageUrl(preset.url);
                    setTitle(preset.title);
                    setHint(preset.hint);
                  }}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700"
                >
                  {preset.name}
                </button>
              ))}
            </div>

            {/* Image Preview Box */}
            {imageUrl && (
              <div className="w-full h-32 rounded-xl overflow-hidden mt-2 border border-slate-700 bg-slate-950 relative">
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={() => setError('Unable to load image from URL. Try another link or upload.')}
                />
                <span className="absolute bottom-1 right-2 text-[10px] bg-slate-900/80 px-2 py-0.5 rounded text-emerald-400">
                  Image Ready
                </span>
              </div>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="animals">Wildlife & Animals</option>
              <option value="landmarks">World Landmarks</option>
              <option value="food">Cuisine & Food</option>
              <option value="space">Space & Astronomy</option>
              <option value="nature">Nature & Wonders</option>
              <option value="vehicles">Vehicles & Transport</option>
              <option value="objects">Objects & Retro</option>
            </select>
          </div>

          {/* Optional Hint */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Hint / Riddle <span className="font-normal text-slate-500">(Optional)</span>
            </label>
            <input
              type="text"
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="e.g., A famous bridge in California..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Optional Fun Fact */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Fun Fact <span className="font-normal text-slate-500">(Optional)</span>
            </label>
            <input
              type="text"
              value={funFact}
              onChange={(e) => setFunFact(e.target.value)}
              placeholder="e.g., Did you know it was painted International Orange..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch Custom Challenge</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
};
