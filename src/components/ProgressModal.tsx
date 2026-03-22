import { motion, AnimatePresence } from 'motion/react';
import { UserProgress } from '../types';
import { X, Trophy, Flame, Calendar, CheckCircle2 } from 'lucide-react';

interface ProgressModalProps {
  progress: UserProgress | null;
  onClose: () => void;
}

export default function ProgressModal({ progress, onClose }: ProgressModalProps) {
  if (!progress) return null;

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
          className="bg-zinc-900 border border-white/10 rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl p-8 space-y-8"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">My Learning Progress</h2>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white">
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-6 text-center space-y-2">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto text-emerald-400">
                <Flame size={24} />
              </div>
              <div className="text-3xl font-black text-white">{progress.streak}</div>
              <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-widest">Day Streak</div>
            </div>
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-3xl p-6 text-center space-y-2">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-2xl flex items-center justify-center mx-auto text-cyan-400">
                <Trophy size={24} />
              </div>
              <div className="text-3xl font-black text-white">{progress.completedLetters.length + progress.completedWords.length}</div>
              <div className="text-[10px] uppercase font-bold text-cyan-400 tracking-widest">Items Learned</div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white/5 rounded-2xl p-4 flex items-center justify-between border border-white/5">
              <div className="flex items-center gap-3">
                <div className="text-emerald-400"><CheckCircle2 size={20} /></div>
                <span className="text-white font-medium">Letters Mastered</span>
              </div>
              <span className="text-emerald-400 font-bold">{progress.completedLetters.length}</span>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 flex items-center justify-between border border-white/5">
              <div className="flex items-center gap-3">
                <div className="text-cyan-400"><CheckCircle2 size={20} /></div>
                <span className="text-white font-medium">Words Learned</span>
              </div>
              <span className="text-cyan-400 font-bold">{progress.completedWords.length}</span>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 flex items-center justify-between border border-white/5">
              <div className="flex items-center gap-3">
                <div className="text-orange-400"><CheckCircle2 size={20} /></div>
                <span className="text-white font-medium">Listening Tests</span>
              </div>
              <span className="text-orange-400 font-bold">{progress.listeningScores?.length || 0}</span>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 flex items-center justify-between border border-white/5">
              <div className="flex items-center gap-3">
                <div className="text-white/40"><Calendar size={20} /></div>
                <span className="text-white font-medium">Last Active</span>
              </div>
              <span className="text-white/40 text-sm">{new Date(progress.lastActive).toLocaleDateString()}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 transition-all"
          >
            Keep Learning
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
