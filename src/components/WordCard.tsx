import { motion } from 'motion/react';
import { Word } from '../types';
import { Volume2 } from 'lucide-react';

interface WordCardProps {
  word: Word;
}

export default function WordCard({ word }: WordCardProps) {
  const playAudio = () => {
    if (word.audioUrl) {
      const audio = new Audio(word.audioUrl);
      audio.play();
    }
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/50 rounded-2xl p-6 transition-all duration-300"
    >
      <div className="flex justify-between items-start mb-4">
        <span className="text-3xl font-bold text-white">
          {word.korean}
        </span>
        {word.audioUrl && (
          <button
            onClick={playAudio}
            className="p-2 bg-white/5 hover:bg-cyan-500/20 rounded-full text-white/40 hover:text-cyan-400 transition-all"
          >
            <Volume2 size={18} />
          </button>
        )}
      </div>
      
      <div className="space-y-1">
        <p className="text-lg font-medium text-cyan-400">
          {word.sinhala}
        </p>
        <p className="text-sm text-white/40 italic">
          {word.pronunciation}
        </p>
      </div>

      {word.category && (
        <div className="mt-4 pt-4 border-t border-white/5">
          <span className="text-[10px] uppercase tracking-widest font-bold text-white/30 bg-white/5 px-2 py-1 rounded-md">
            {word.category}
          </span>
        </div>
      )}
    </motion.div>
  );
}
