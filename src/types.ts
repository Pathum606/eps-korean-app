export type Category = 'consonant' | 'vowel' | 'syllable';

export interface HangulLetter {
  id: string;
  char: string;
  romanization: string;
  sinhala: string;
  category: Category;
  audioUrl?: string;
}

export interface Word {
  id: string;
  korean: string;
  sinhala: string;
  pronunciation: string;
  category?: string;
  audioUrl?: string;
  isTypingWord?: boolean; // Flag for typing practice
}

export interface QuizQuestion {
  id: string;
  letterId?: string; // Reference to a letter
  question: string; // The Korean letter
  options: string[]; // 4 Sinhala options
  correctAnswer: string; // The correct Sinhala meaning
}

export interface ListeningQuestion {
  id: string;
  koreanText: string; // The Korean sentence to be spoken
  options: string[]; // 4 options (Sinhala or Korean)
  correctAnswer: string;
  category: string; // e.g., 'Greetings', 'Buying', 'Directions'
  sinhalaTranslation?: string; // For review
}

export interface ReadingQuestion {
  id: string;
  koreanText: string; // The Korean text to read
  options: string[]; // 4 options (Korean or Sinhala)
  correctAnswer: string;
  category: string;
}

export interface ListeningSessionResult {
  date: string;
  score: number;
  total: number;
  questions: {
    questionId: string;
    userAnswer: string;
    isCorrect: boolean;
  }[];
}

export interface UserProgress {
  userId: string;
  completedLetters: string[];
  completedWords: string[];
  quizScores: { date: string; score: number; total: number; difficulty?: string }[];
  listeningScores?: { date: string; score: number; total: number }[];
  examScores?: { date: string; score: number; total: number; percentage: number; status: 'PASS' | 'FAIL' }[];
  streak: number;
  lastActive: string;
}
