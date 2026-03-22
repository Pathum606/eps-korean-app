import React from 'react';
import { motion } from 'motion/react';
import { HangulLetter } from '../types';
import { Volume2 } from 'lucide-react';

interface HangulCardProps {
  letter: HangulLetter;
  onClick: (letter: HangulLetter) => void;
}

export default function HangulCard({ letter, onClick }: HangulCardProps) {
  const playAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (letter.audioUrl) {
      const audio = new Audio(letter.audioUrl);
      audio.play();
    }
  };

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(letter)}
      className="group relative bg-white/5 hover:bg-white/10 border border-white/10 hover:border-emerald-500/50 rounded-2xl p-6 cursor-pointer transition-all duration-300"
    >
      <div className="flex flex-col items-center gap-4">
        <span className="text-5xl font-bold text-white group-hover:text-emerald-400 transition-colors">
          {letter.char}
        </span>
        <div className="flex flex-col items-center">
          <span className="text-sm font-mono text-emerald-400/80 uppercase tracking-widest">
            {letter.romanization}
          </span>
          <span className="text-lg font-medium text-white/90 mt-1">
            {letter.sinhala}
          </span>
        </div>
      </div>

      {letter.audioUrl && (
        <button
          onClick={playAudio}
          className="absolute top-3 right-3 p-2 text-white/40 hover:text-emerald-400 transition-colors"
        >
          <Volume2 size={18} />
        </button>
      )}

      <div className="absolute inset-0 rounded-2xl bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </motion.div>
  );
}
