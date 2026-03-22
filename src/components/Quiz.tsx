import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QuizQuestion } from '../types';
import { CheckCircle2, XCircle, Trophy, RotateCcw, ArrowRight } from 'lucide-react';

interface QuizProps {
  questions: QuizQuestion[];
  onClose: () => void;
}

export default function Quiz({ questions, onClose }: QuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [shuffledQuestions, setShuffledQuestions] = useState<QuizQuestion[]>([]);

  useEffect(() => {
    if (questions.length > 0) {
      setShuffledQuestions([...questions].sort(() => 0.5 - Math.random()));
    }
  }, [questions]);

  const handleAnswer = (answer: string) => {
    if (selectedAnswer) return;
    setSelectedAnswer(answer);
    if (answer === shuffledQuestions[currentIndex].correctAnswer) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIndex + 1 < shuffledQuestions.length) {
      setCurrentIndex(c => c + 1);
      setSelectedAnswer(null);
    } else {
      setIsFinished(true);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-6 text-center">
        <div className="space-y-4">
          <p className="text-xl text-white">No quiz questions available.</p>
          <p className="text-white/60">Add some questions in the Admin Panel.</p>
          <button onClick={onClose} className="px-8 py-3 bg-emerald-500 text-white rounded-full font-bold">Close</button>
        </div>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-zinc-900 border border-white/10 rounded-3xl p-12 max-w-md w-full text-center space-y-8"
        >
          <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-emerald-400">
            <Trophy size={48} />
          </div>
          <div className="space-y-2">
            <h2 className="text-4xl font-bold text-white">Quiz Finished!</h2>
            <p className="text-white/60">Great job practicing your Hangul.</p>
          </div>
          <div className="text-6xl font-black text-emerald-400">
            {score}/{shuffledQuestions.length}
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                setCurrentIndex(0);
                setScore(0);
                setSelectedAnswer(null);
                setIsFinished(false);
                setShuffledQuestions([...questions].sort(() => 0.5 - Math.random()));
              }}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
            >
              <RotateCcw size={20} />
              Try Again
            </button>
            <button
              onClick={onClose}
              className="w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all"
            >
              Back to Lessons
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const current = shuffledQuestions[currentIndex];
  if (!current) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Question {currentIndex + 1} of {shuffledQuestions.length}</span>
            <div className="h-1.5 w-48 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${((currentIndex + 1) / shuffledQuestions.length) * 100}%` }}
              />
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white">
            <XCircle size={24} />
          </button>
        </div>

        <div className="bg-zinc-900 border border-white/10 rounded-3xl p-12 text-center space-y-12">
          <div className="space-y-4">
            <p className="text-white/40 text-sm uppercase tracking-[0.2em]">Identify this character</p>
            <h3 className="text-8xl font-bold text-white">{current.question}</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {current.options.map((option, idx) => {
              const isCorrect = option === current.correctAnswer;
              const isSelected = selectedAnswer === option;
              
              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(option)}
                  disabled={!!selectedAnswer}
                  className={`
                    p-6 rounded-2xl border-2 text-xl font-bold transition-all flex items-center justify-between
                    ${!selectedAnswer ? 'bg-white/5 border-white/10 hover:border-emerald-500/50 hover:bg-white/10 text-white' : ''}
                    ${selectedAnswer && isCorrect ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : ''}
                    ${selectedAnswer && isSelected && !isCorrect ? 'bg-red-500/20 border-red-500 text-red-400' : ''}
                    ${selectedAnswer && !isSelected && !isCorrect ? 'bg-white/5 border-white/10 text-white/20' : ''}
                  `}
                >
                  {option}
                  {selectedAnswer && isCorrect && <CheckCircle2 size={24} />}
                  {selectedAnswer && isSelected && !isCorrect && <XCircle size={24} />}
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {selectedAnswer && (
              <motion.button
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                onClick={nextQuestion}
                className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20"
              >
                {currentIndex + 1 === shuffledQuestions.length ? 'Finish Quiz' : 'Next Question'}
                <ArrowRight size={20} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
