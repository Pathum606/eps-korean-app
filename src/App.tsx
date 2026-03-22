import { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { auth, db } from './firebase';
import { collection, onSnapshot, query, doc, setDoc, getDoc, serverTimestamp, addDoc, orderBy } from 'firebase/firestore';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string | null;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string | null;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

import { useAuthState } from 'react-firebase-hooks/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Search, BookOpen, GraduationCap, LayoutGrid, Sparkles, Keyboard, Volume2, Hash, MessageSquare, Star, ArrowRight } from 'lucide-react';
import { HangulLetter, Word, UserProgress, Category, QuizQuestion } from './types';
import { initialLetters, initialWords, initialQuizQuestions } from './seedData';

import Navbar from './components/Navbar';
import HangulCard from './components/HangulCard';
import WordCard from './components/WordCard';
import AdminPanel from './components/AdminPanel';
import Quiz from './components/Quiz';
import LetterDetail from './components/LetterDetail';
import ProgressModal from './components/ProgressModal';
import TypingPractice from './components/TypingPractice';
import SmartLearning from './components/SmartLearning';
import EPSExam from './components/EPSExam';
import KoreanNumbers from './components/KoreanNumbers';
import UserReviews from './components/UserReviews';
import TermsAndConditions from './components/TermsAndConditions';
import About from './components/About';
import Contact from './components/Contact';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user] = useAuthState(auth);
  const [letters, setLetters] = useState<HangulLetter[]>([]);
  const [words, setWords] = useState<Word[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<Category | 'all' | 'words'>('all');
  const [reviews, setReviews] = useState<any[]>([]);
  
  // Modals
  const [showAdmin, setShowAdmin] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<HangulLetter | null>(null);

  // Fetch Letters
  useEffect(() => {
    const q = query(collection(db, 'hangul_letters'));
    return onSnapshot(q, (snapshot) => {
      setLetters(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HangulLetter)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'hangul_letters'));
  }, []);

  // Fetch Words
  useEffect(() => {
    const q = query(collection(db, 'words'));
    return onSnapshot(q, (snapshot) => {
      setWords(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Word)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'words'));
  }, []);

  // Fetch Quiz Questions
  useEffect(() => {
    const q = query(collection(db, 'quiz_questions'));
    return onSnapshot(q, (snapshot) => {
      setQuizQuestions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as QuizQuestion)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'quiz_questions'));
  }, []);

  // Fetch Reviews for Home Preview
  useEffect(() => {
    const q = query(collection(db, 'reviews'), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => {
      setReviews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'reviews'));
  }, []);

  // Fetch/Init Progress
  useEffect(() => {
    if (!user) {
      setProgress(null);
      return;
    }

    const progressRef = doc(db, 'user_progress', user.uid);
    return onSnapshot(progressRef, async (snapshot) => {
      if (snapshot.exists()) {
        setProgress(snapshot.data() as UserProgress);
      } else {
        const initialProgress: UserProgress = {
          userId: user.uid,
          completedLetters: [],
          completedWords: [],
          streak: 1,
          lastActive: new Date().toISOString(),
          quizScores: []
        };
        try {
          await setDoc(progressRef, initialProgress);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `user_progress/${user.uid}`);
        }
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, `user_progress/${user.uid}`));
  }, [user]);

  // Seed Data if empty
  useEffect(() => {
    if (letters.length === 0) {
      initialLetters.forEach(async (l) => {
        try {
          await addDoc(collection(db, 'hangul_letters'), l);
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, 'hangul_letters');
        }
      });
    }
    if (words.length === 0) {
      initialWords.forEach(async (w) => {
        try {
          await addDoc(collection(db, 'words'), w);
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, 'words');
        }
      });
    }
    if (quizQuestions.length === 0) {
      initialQuizQuestions.forEach(async (q) => {
        try {
          await addDoc(collection(db, 'quiz_questions'), q);
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, 'quiz_questions');
        }
      });
    }
  }, [letters.length, words.length, quizQuestions.length]);

  const filteredLetters = useMemo(() => {
    return letters.filter(l => {
      const matchesSearch = l.char.includes(searchQuery) || 
                           l.romanization.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           l.sinhala.includes(searchQuery);
      const matchesTab = activeTab === 'all' || ((activeTab as any) !== 'words' && l.category === activeTab);
      return matchesSearch && matchesTab && (activeTab as any) !== 'words';
    });
  }, [letters, searchQuery, activeTab]);

  const filteredWords = useMemo(() => {
    return words.filter(w => {
      const matchesSearch = w.korean.includes(searchQuery) || 
                           w.sinhala.includes(searchQuery) ||
                           w.pronunciation.includes(searchQuery);
      return matchesSearch && (activeTab as any) === 'words';
    });
  }, [words, searchQuery, activeTab]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length;
  }, [reviews]);

  const handleLetterClick = async (letter: HangulLetter) => {
    setSelectedLetter(letter);
    if (user && progress && !progress.completedLetters.includes(letter.id)) {
      const progressRef = doc(db, 'user_progress', user.uid);
      await setDoc(progressRef, {
        ...progress,
        completedLetters: [...progress.completedLetters, letter.id],
        lastActive: new Date().toISOString()
      });
    }
  };

  return (
    <Layout 
      onAdminClick={() => setShowAdmin(true)} 
      onProgressClick={() => setShowProgress(true)}
    >
      <Routes>
        <Route path="/" element={
          <div className="space-y-12">
            {/* Hero Section */}
            <section className="relative py-12 text-center space-y-6 overflow-hidden rounded-[3rem] bg-gradient-to-br from-emerald-500/10 via-transparent to-cyan-500/10 border border-white/5">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none" />
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="space-y-4"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10 text-emerald-400 text-xs font-bold uppercase tracking-widest">
                  <Sparkles size={14} />
                  Start Your Korean Journey
                </div>
                <h1 className="text-5xl sm:text-7xl font-black tracking-tight leading-tight">
                  Learn Hangul <br />
                  <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                    with Sinhala
                  </span>
                </h1>
                <p className="text-white/40 max-w-2xl mx-auto text-lg">
                  Master the Korean alphabet and vocabulary through an interactive, 
                  beginner-friendly experience designed specifically for Sri Lankan learners.
                </p>
              </motion.div>

              <div className="flex flex-wrap justify-center gap-4 pt-4">
                <button
                  onClick={() => navigate('/smart-learning')}
                  className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-600 hover:to-emerald-600 text-white rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-cyan-500/20 transition-all hover:scale-105 active:scale-95"
                >
                  <Sparkles size={20} />
                  Smart Learning Mode
                </button>
                <button
                  onClick={() => navigate('/quiz')}
                  className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
                >
                  <GraduationCap size={20} />
                  Start Practice Quiz
                </button>
                <button
                  onClick={() => navigate('/typing')}
                  className="px-8 py-4 bg-cyan-500 hover:bg-cyan-600 text-white rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-cyan-500/20 transition-all hover:scale-105 active:scale-95"
                >
                  <Keyboard size={20} />
                  Typing Practice
                </button>
                <button
                  onClick={() => navigate('/listening')}
                  className="px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-orange-500/20 transition-all hover:scale-105 active:scale-95"
                >
                  <Volume2 size={20} />
                  EPS Listening
                </button>
                <button
                  onClick={() => navigate('/numbers')}
                  className="px-8 py-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95"
                >
                  <Hash size={20} />
                  Numbers 1–1000
                </button>
                <button
                  onClick={() => setActiveTab('words')}
                  className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold flex items-center gap-2 border border-white/10 transition-all"
                >
                  <BookOpen size={20} />
                  Learn Words
                </button>
              </div>

              {/* Reviews Preview */}
              {reviews.length > 0 && (
                <section className="pt-8 border-t border-white/5">
                  <div className="flex items-center justify-between mb-8">
                    <div className="space-y-1">
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <MessageSquare className="text-yellow-400" size={24} />
                        User Feedback
                      </h2>
                      <div className="flex items-center gap-2 text-white/40 text-sm font-bold uppercase tracking-widest">
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star 
                              key={s} 
                              size={14} 
                              className={s <= Math.round(averageRating) ? 'fill-yellow-400 text-yellow-400' : 'text-white/10'} 
                            />
                          ))}
                        </div>
                        <span>{averageRating.toFixed(1)} / 5 Average Rating</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => navigate('/reviews')}
                      className="text-yellow-400 hover:text-yellow-300 text-sm font-bold uppercase tracking-widest flex items-center gap-2 transition-colors"
                    >
                      View All Reviews
                      <ArrowRight size={16} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {reviews.slice(0, 3).map((review) => (
                      <div 
                        key={review.id}
                        className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-3 hover:border-white/20 transition-all cursor-pointer"
                        onClick={() => navigate('/reviews')}
                      >
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star 
                              key={s} 
                              size={12} 
                              className={s <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-white/10'} 
                            />
                          ))}
                        </div>
                        <p className="text-white/60 text-sm italic line-clamp-2">"{review.comment}"</p>
                        <p className="text-white font-bold text-xs">— {review.name}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </section>

            {/* Search & Filter */}
            <div className="sticky top-24 z-40 bg-[#050505]/80 backdrop-blur-xl py-4 flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-white/5">
              <div className="relative w-full sm:max-w-md group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-emerald-400 transition-colors" size={20} />
                <input
                  type="text"
                  placeholder="Search letters or words..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white focus:border-emerald-500 outline-none transition-all placeholder:text-white/20"
                />
              </div>

              <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10 overflow-x-auto no-scrollbar max-w-full">
                {[
                  { id: 'all', label: 'All Letters', icon: LayoutGrid },
                  { id: 'consonant', label: 'Consonants', icon: Sparkles },
                  { id: 'vowel', label: 'Vowels', icon: Sparkles },
                  { id: 'syllable', label: 'Syllables', icon: Sparkles },
                  { id: 'words', label: 'Words', icon: BookOpen },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`
                      flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all
                      ${activeTab === tab.id 
                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                        : 'text-white/40 hover:text-white/60 hover:bg-white/5'}
                    `}
                  >
                    <tab.icon size={16} />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
              <AnimatePresence mode="popLayout">
                {activeTab !== 'words' ? (
                  filteredLetters.map((letter: HangulLetter) => (
                    <div key={letter.id}>
                      <HangulCard 
                        letter={letter} 
                        onClick={handleLetterClick} 
                      />
                    </div>
                  ))
                ) : (
                  filteredWords.map((word: Word) => (
                    <div key={word.id} className="col-span-2">
                      <WordCard word={word} />
                    </div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Empty State */}
            {(activeTab !== 'words' ? filteredLetters : filteredWords).length === 0 && (
              <div className="py-20 text-center space-y-4">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto text-white/20">
                  <Search size={40} />
                </div>
                <div className="space-y-1">
                  <p className="text-xl font-bold text-white">No results found</p>
                  <p className="text-white/40">Try searching for something else or check another category.</p>
                </div>
              </div>
            )}
          </div>
        } />
        
        <Route path="/smart-learning" element={
          <SmartLearning
            allWords={words}
            onClose={() => navigate('/')}
          />
        } />
        
        <Route path="/quiz" element={
          <Quiz 
            questions={quizQuestions} 
            onClose={() => navigate('/')} 
          />
        } />
        
        <Route path="/typing" element={
          <TypingPractice
            words={words}
            onClose={() => navigate('/')}
          />
        } />

        <Route path="/listening" element={
          <ErrorBoundary>
            <EPSExam
              onClose={() => navigate('/')}
            />
          </ErrorBoundary>
        } />

        <Route path="/numbers" element={
          <KoreanNumbers
            onClose={() => navigate('/')}
          />
        } />

        <Route path="/reviews" element={
          <UserReviews />
        } />

        <Route path="/terms" element={
          <TermsAndConditions />
        } />

        <Route path="/about" element={
          <About />
        } />

        <Route path="/contact" element={
          <Contact />
        } />
      </Routes>

      {/* Modals */}
      {showAdmin && (
        <AdminPanel 
          letters={letters} 
          words={words} 
          quizQuestions={quizQuestions}
          onClose={() => setShowAdmin(false)} 
        />
      )}
      
      {showProgress && (
        <ProgressModal 
          progress={progress} 
          onClose={() => setShowProgress(false)} 
        />
      )}

      <LetterDetail 
        letter={selectedLetter} 
        onClose={() => setSelectedLetter(null)} 
      />
    </Layout>
  );
}
