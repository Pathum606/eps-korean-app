import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Word } from '../types';
import KoreanKeyboard from './KoreanKeyboard';
import { CheckCircle2, Trophy, RotateCcw, ArrowRight, X, Delete, Trash2 } from 'lucide-react';
import * as Hangul from 'hangul-js';

interface TypingPracticeProps {
  words: Word[];
  onClose: () => void;
}

export default function TypingPractice({ words, onClose }: TypingPracticeProps) {
  const typingWords = useMemo(() => words.filter(w => w.isTypingWord), [words]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputBuffer, setInputBuffer] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const currentWord = typingWords[currentIndex];
  const composedInput = useMemo(() => Hangul.assemble(inputBuffer), [inputBuffer]);

  useEffect(() => {
    if (composedInput === currentWord?.korean) {
      setFeedback('correct');
      setScore(s => s + 1);
    }
  }, [composedInput, currentWord]);

  const handleInput = (char: string) => {
    if (feedback === 'correct') return;
    setInputBuffer(prev => [...prev, char]);
  };

  const handleDelete = () => {
    if (feedback === 'correct') return;
    setInputBuffer(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (feedback === 'correct') return;
    setInputBuffer([]);
  };

  const nextWord = () => {
    if (currentIndex + 1 < typingWords.length) {
      setCurrentIndex(c => c + 1);
      setInputBuffer([]);
      setFeedback(null);
    } else {
      setIsFinished(true);
    }
  };

  if (typingWords.length === 0) {
    return (
      <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-6 text-center">
        <div className="space-y-4">
          <p className="text-xl text-white">No typing practice words available.</p>
          <p className="text-white/60">Mark some words as "Typing Practice" in the Admin Panel.</p>
          <button onClick={onClose} className="px-8 py-3 bg-emerald-500 text-white rounded-full font-bold">Close</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950/50 pt-4 pb-12 px-6 flex flex-col rounded-[2.5rem] border border-white/5">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400">
              <Trophy size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Typing Practice</h2>
              <p className="text-white/40">Master Hangul typing</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/5 rounded-full text-white/40 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <AnimatePresence mode="wait">
          {!isFinished ? (
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8 flex-1 flex flex-col"
            >
              {/* Progress Bar */}
              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-emerald-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentIndex + 1) / typingWords.length) * 100}%` }}
                />
              </div>

              {/* Word Card */}
              <div className="bg-white/5 border border-white/10 rounded-3xl p-12 text-center space-y-8">
                <div className="space-y-2">
                  <span className="text-sm font-bold text-emerald-400 uppercase tracking-widest">Type this word</span>
                  <h3 className="text-6xl font-bold text-white">{currentWord.sinhala}</h3>
                  <p className="text-xl text-white/40 italic">{currentWord.pronunciation}</p>
                </div>

                <div className="relative max-w-md mx-auto">
                  <div className={`w-full p-6 bg-black/40 border-2 rounded-2xl text-4xl font-bold text-center transition-all ${
                    feedback === 'correct' ? 'border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-500/20' : 
                    'border-white/10 text-white'
                  }`}>
                    {composedInput || <span className="text-white/20">Type in Korean...</span>}
                  </div>
                  
                  {feedback === 'correct' && (
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -right-4 -top-4 w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-lg"
                    >
                      <CheckCircle2 size={24} />
                    </motion.div>
                  )}
                </div>

                <div className="flex justify-center gap-4">
                  <button
                    onClick={handleDelete}
                    className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-white/60 transition-colors"
                    title="Backspace"
                  >
                    <Delete size={24} />
                  </button>
                  <button
                    onClick={handleClear}
                    className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-red-400/60 transition-colors"
                    title="Clear All"
                  >
                    <Trash2 size={24} />
                  </button>
                </div>
              </div>

              {feedback === 'correct' && (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={nextWord}
                  className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
                >
                  Next Word <ArrowRight size={20} />
                </motion.button>
              )}

              <div className="flex-1" />

              {/* Keyboard */}
              <div className="keyboard-sticky bg-zinc-950/90 backdrop-blur-xl border-t border-white/10 -mx-6 px-6 py-6 mt-8">
                <div className="max-w-4xl mx-auto">
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-2xl">
                    <KoreanKeyboard onInput={handleInput} onDelete={handleDelete} />
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white/5 border border-white/10 rounded-3xl p-12 text-center space-y-8"
            >
              <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto">
                <Trophy size={48} />
              </div>
              <div className="space-y-2">
                <h2 className="text-4xl font-bold text-white">Practice Complete!</h2>
                <p className="text-white/60 text-lg">You've mastered these words.</p>
              </div>
              <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                <div className="bg-white/5 p-4 rounded-2xl">
                  <p className="text-sm text-white/40">Accuracy</p>
                  <p className="text-2xl font-bold text-emerald-400">100%</p>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl">
                  <p className="text-sm text-white/40">Words</p>
                  <p className="text-2xl font-bold text-cyan-400">{typingWords.length}</p>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <button
                  onClick={() => {
                    setCurrentIndex(0);
                    setInputBuffer([]);
                    setFeedback(null);
                    setIsFinished(false);
                    setScore(0);
                  }}
                  className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <RotateCcw size={20} /> Try Again
                </button>
                <button
                  onClick={onClose}
                  className="w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all"
                >
                  Back to Home
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
