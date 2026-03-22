import { motion, AnimatePresence } from 'motion/react';
import { HangulLetter } from '../types';
import { X, Volume2, Info } from 'lucide-react';

interface LetterDetailProps {
  letter: HangulLetter | null;
  onClose: () => void;
}

export default function LetterDetail({ letter, onClose }: LetterDetailProps) {
  if (!letter) return null;

  const playAudio = () => {
    if (letter.audioUrl) {
      const audio = new Audio(letter.audioUrl);
      audio.play();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-zinc-900 border border-white/10 rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl"
        >
          <div className="relative h-48 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center">
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 bg-black/20 hover:bg-black/40 rounded-full text-white/60 hover:text-white transition-all"
            >
              <X size={20} />
            </button>
            <span className="text-9xl font-bold text-white drop-shadow-2xl">
              {letter.char}
            </span>
          </div>

          <div className="p-10 space-y-8">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-[0.2em]">
                  {letter.category}
                </span>
                <h3 className="text-4xl font-bold text-white">
                  {letter.sinhala}
                </h3>
              </div>
              {letter.audioUrl && (
                <button
                  onClick={playAudio}
                  className="w-16 h-16 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
                >
                  <Volume2 size={32} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest block mb-1">Romanization</span>
                <span className="text-xl font-mono text-emerald-400">{letter.romanization}</span>
              </div>
              <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest block mb-1">Pronunciation</span>
                <span className="text-xl text-white/90">{letter.sinhala}</span>
              </div>
            </div>

            <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-6 flex gap-4">
              <div className="text-emerald-400 shrink-0">
                <Info size={24} />
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-white">Learning Tip</h4>
                <p className="text-sm text-white/60 leading-relaxed">
                  Focus on the shape of the character. In Korean, {letter.char} represents the {letter.category} sound '{letter.romanization}'. Practice writing it while saying '{letter.sinhala}' aloud.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all border border-white/10"
            >
              Got it!
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
