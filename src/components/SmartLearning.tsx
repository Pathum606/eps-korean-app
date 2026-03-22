import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Word, UserProgress } from '../types';
import KoreanKeyboard from './KoreanKeyboard';
import { speakKorean } from '../services/ttsService';
import { db, auth } from '../firebase';
import { doc, updateDoc, arrayUnion, getDoc } from 'firebase/firestore';
import * as Hangul from 'hangul-js';
import { 
  Volume2, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Trophy, 
  RotateCcw, 
  X, 
  Settings, 
  Key as KeyIcon,
  Lightbulb,
  Eye,
  EyeOff,
  Calendar,
  Zap,
  Trash2,
  Delete
} from 'lucide-react';

interface SmartLearningProps {
  allWords: Word[];
  onClose: () => void;
  userProgress?: UserProgress;
}

type Difficulty = 'easy' | 'medium' | 'hard' | 'daily';

export default function SmartLearning({ allWords, onClose, userProgress }: SmartLearningProps) {
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [sessionWords, setSessionWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputBuffer, setInputBuffer] = useState<string[]>([]); // Stores raw jamo
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [customKey, setCustomKey] = useState('');
  const [showRomanization, setShowRomanization] = useState(true);
  const [hintUsed, setHintUsed] = useState(false);

  // Derived composed Hangul
  const composedInput = useMemo(() => Hangul.assemble(inputBuffer), [inputBuffer]);

  // Initialize session based on difficulty
  const startSession = (level: Difficulty) => {
    let filtered = [...allWords];
    
    if (level === 'daily') {
      // Seed based on current date
      const today = new Date().toISOString().slice(0, 10);
      const seed = today.split('-').reduce((acc, val) => acc + parseInt(val), 0);
      const seededRandom = (s: number) => {
        const x = Math.sin(s) * 10000;
        return x - Math.floor(x);
      };
      
      filtered = filtered
        .map(w => ({ w, sort: seededRandom(seed + w.korean.length) }))
        .sort((a, b) => a.sort - b.sort)
        .map(x => x.w);
    } else {
      if (level === 'easy') filtered = filtered.filter(w => w.korean.length <= 2);
      if (level === 'medium') filtered = filtered.filter(w => w.korean.length >= 3 && w.korean.length <= 4);
      if (level === 'hard') filtered = filtered.filter(w => w.korean.length >= 5);
      
      filtered = filtered.sort(() => 0.5 - Math.random());
    }

    setSessionWords(filtered.slice(0, 10));
    setDifficulty(level);
    setCurrentIndex(0);
    setScore(0);
    setInputBuffer([]);
    setFeedback(null);
    setIsFinished(false);
    setHintUsed(false);
  };

  const currentWord = sessionWords[currentIndex];

  const handleCheck = () => {
    if (feedback) return;
    
    if (composedInput === currentWord?.korean) {
      setFeedback('correct');
      // Penalty for hint: only 0.5 points
      setScore(s => s + (hintUsed ? 0.5 : 1));
    } else {
      setFeedback('wrong');
    }
  };

  const nextWord = () => {
    if (currentIndex + 1 < sessionWords.length) {
      setCurrentIndex(c => c + 1);
      setInputBuffer([]);
      setFeedback(null);
      setHintUsed(false);
    } else {
      finishSession();
    }
  };

  const finishSession = async () => {
    setIsFinished(true);
    
    // Save to Firebase
    if (auth.currentUser) {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      try {
        const sessionResult = {
          date: new Date().toISOString(),
          score,
          total: 10,
          difficulty: difficulty || 'easy'
        };
        
        await updateDoc(userRef, {
          quizScores: arrayUnion(sessionResult),
          lastActive: new Date().toISOString()
        });
      } catch (error) {
        console.error("Error saving progress:", error);
      }
    }
  };

  const handlePlayVoice = () => {
    if (currentWord) {
      speakKorean(currentWord.korean);
    }
  };

  const handleInput = (char: string) => {
    if (feedback) return;
    setInputBuffer(prev => [...prev, char]);
  };

  const handleDelete = () => {
    if (feedback) return;
    setInputBuffer(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (feedback) return;
    setInputBuffer([]);
  };

  const handleHint = () => {
    if (feedback || !currentWord) return;
    setHintUsed(true);
    // Show first character
    const firstChar = currentWord.korean[0];
    const jamos = Hangul.disassemble(firstChar);
    setInputBuffer(jamos);
  };

  if (!difficulty) {
    return (
      <div className="fixed inset-0 z-[70] bg-black/95 flex items-center justify-center p-6">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-zinc-900 border border-white/10 rounded-[2.5rem] p-8 sm:p-12 max-w-2xl w-full space-y-8 shadow-2xl"
        >
          <div className="text-center space-y-2">
            <h2 className="text-4xl font-bold text-white">Smart Learning</h2>
            <p className="text-white/40">Select your challenge level to begin</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { id: 'easy', label: 'Easy', desc: 'Short words (1-2 chars)', icon: <Zap size={20} className="text-emerald-400" /> },
              { id: 'medium', label: 'Medium', desc: 'Normal words (3-4 chars)', icon: <Zap size={20} className="text-cyan-400" /> },
              { id: 'hard', label: 'Hard', desc: 'Long words (5+ chars)', icon: <Zap size={20} className="text-purple-400" /> },
              { id: 'daily', label: 'Daily Challenge', desc: 'Same words for everyone', icon: <Calendar size={20} className="text-orange-400" /> },
            ].map((level) => (
              <button
                key={level.id}
                onClick={() => startSession(level.id as Difficulty)}
                className="p-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-3xl text-left transition-all hover:scale-[1.02] active:scale-[0.98] group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 bg-white/5 rounded-xl group-hover:bg-white/10 transition-colors">
                    {level.icon}
                  </div>
                  <ArrowRight size={16} className="text-white/20 group-hover:text-white/60 transition-colors" />
                </div>
                <h4 className="text-xl font-bold text-white">{level.label}</h4>
                <p className="text-sm text-white/40">{level.desc}</p>
              </button>
            ))}
          </div>

          <button
            onClick={onClose}
            className="w-full py-4 text-white/40 hover:text-white font-bold transition-colors"
          >
            Cancel
          </button>
        </motion.div>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="fixed inset-0 z-[70] bg-black/95 flex items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-zinc-900 border border-white/10 rounded-3xl p-12 max-w-md w-full text-center space-y-8"
        >
          <div className="w-24 h-24 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto text-cyan-400">
            <Trophy size={48} />
          </div>
          <div className="space-y-2">
            <h2 className="text-4xl font-bold text-white">Session Complete!</h2>
            <p className="text-white/60">You've mastered these {difficulty} words.</p>
          </div>
          <div className="text-6xl font-black text-cyan-400">
            {score}/10
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => setDifficulty(null)}
              className="w-full py-4 bg-cyan-500 hover:bg-cyan-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
            >
              <RotateCcw size={20} />
              New Session
            </button>
            <button
              onClick={onClose}
              className="w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black/95 pt-4 pb-12 px-4 sm:px-8 flex flex-col rounded-[2.5rem] border border-white/5">
      <div className="w-full max-w-3xl mx-auto flex-1 flex flex-col space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1 flex-1">
            <div className="flex justify-between text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-1">
              <span>Question {currentIndex + 1} of 10</span>
              <span>Score: {score}</span>
            </div>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-cyan-500"
                initial={{ width: 0 }}
                animate={{ width: `${((currentIndex + 1) / 10) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 ml-6">
            <button 
              onClick={() => setShowRomanization(!showRomanization)}
              className={`p-2 rounded-full transition-colors ${showRomanization ? 'text-cyan-400 bg-cyan-400/10' : 'text-white/40 hover:text-white'}`}
              title="Toggle Romanization"
            >
              {showRomanization ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-colors"
            >
              <Settings size={20} />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-zinc-900 border border-white/10 rounded-2xl p-4 overflow-hidden"
            >
              <div className="flex items-center gap-3 mb-3">
                <KeyIcon size={16} className="text-cyan-400" />
                <span className="text-sm font-bold text-white">Gemini API Key (Optional)</span>
              </div>
              <input
                type="password"
                placeholder="Enter your API key..."
                value={customKey}
                onChange={(e) => setCustomKey(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:border-cyan-500 outline-none"
              />
              <p className="text-[10px] text-white/40 mt-2">
                Fallback to browser TTS if key is missing or invalid.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Learning Card */}
        <div className="bg-zinc-900 border border-white/10 rounded-[2.5rem] p-8 sm:p-12 text-center space-y-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
          
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2">
              <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold text-white/40 uppercase tracking-widest">
                {difficulty}
              </span>
            </div>
            <h3 className="text-5xl sm:text-7xl font-bold text-white">{currentWord.sinhala}</h3>
            
            {showRomanization && (
              <p className="text-cyan-400/60 font-medium italic">({currentWord.pronunciation})</p>
            )}

            <div className="flex items-center justify-center gap-3">
              <button 
                onClick={handlePlayVoice}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-cyan-400 text-sm font-bold transition-all"
              >
                <Volume2 size={18} />
                🔊 Play Voice
              </button>
              <button 
                onClick={handleHint}
                disabled={hintUsed || feedback !== null}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-30 rounded-full text-orange-400 text-sm font-bold transition-all"
              >
                <Lightbulb size={18} />
                💡 Hint
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className={`
              w-full bg-black/40 border-2 rounded-3xl p-6 text-4xl sm:text-6xl font-bold text-center min-h-[120px] flex items-center justify-center transition-all relative
              ${feedback === 'correct' ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' : ''}
              ${feedback === 'wrong' ? 'border-red-500 text-red-400 bg-red-500/5' : ''}
              ${!feedback ? 'border-white/10 text-white' : ''}
            `}>
              {composedInput || <span className="text-white/10">...</span>}
            </div>

            <AnimatePresence>
              {feedback === 'correct' && (
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="flex items-center justify-center gap-2 text-emerald-400 font-bold"
                >
                  <CheckCircle2 size={20} />
                  ✅ Correct! {hintUsed && <span className="text-xs text-white/40">(Hint used: 0.5 pts)</span>}
                </motion.div>
              )}
              {feedback === 'wrong' && (
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-center gap-2 text-red-400 font-bold">
                    <XCircle size={20} />
                    ❌ Wrong
                  </div>
                  <p className="text-white/60 text-sm">Correct word: <span className="text-white font-bold">{currentWord.korean}</span></p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex-1" />

          <div className="keyboard-sticky bg-black/90 backdrop-blur-xl border-t border-white/10 -mx-8 sm:-mx-12 px-8 sm:px-12 py-6 mt-8">
            <div className="max-w-3xl mx-auto space-y-4">
              <KoreanKeyboard onInput={handleInput} onDelete={handleDelete} />
              
              <div className="flex gap-2">
                <button
                  onClick={handleDelete}
                  className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white/60 rounded-xl flex items-center justify-center gap-2 transition-all"
                >
                  <Delete size={18} />
                  Backspace
                </button>
                <button
                  onClick={handleClear}
                  className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white/60 rounded-xl flex items-center justify-center gap-2 transition-all"
                >
                  <Trash2 size={18} />
                  Clear All
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            {!feedback ? (
              <button
                onClick={handleCheck}
                disabled={!composedInput}
                className="flex-1 py-5 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl font-bold shadow-xl shadow-cyan-500/20 transition-all"
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={nextWord}
                className="flex-1 py-5 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
              >
                {currentIndex + 1 === 10 ? 'Finish Session' : 'Next Word'}
                <ArrowRight size={20} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
