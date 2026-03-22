import React, { useState } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { HangulLetter, Word, QuizQuestion, Category } from '../types';
import { Plus, Trash2, Edit2, X, Save } from 'lucide-react';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface AdminPanelProps {
  letters: HangulLetter[];
  words: Word[];
  quizQuestions: QuizQuestion[];
  onClose: () => void;
}

export default function AdminPanel({ letters, words, quizQuestions, onClose }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'letters' | 'words' | 'quiz'>('letters');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  const handleSaveLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(doc(db, 'hangul_letters', editingId), formData);
      } else {
        await addDoc(collection(db, 'hangul_letters'), formData);
      }
      setEditingId(null);
      setFormData({});
    } catch (error) {
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, 'hangul_letters');
    }
  };

  const handleSaveWord = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(doc(db, 'words', editingId), formData);
      } else {
        await addDoc(collection(db, 'words'), formData);
      }
      setEditingId(null);
      setFormData({});
    } catch (error) {
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, 'words');
    }
  };

  const handleSaveQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        options: formData.optionsString?.split(',').map((s: string) => s.trim()) || []
      };
      delete data.optionsString;
      
      if (editingId) {
        await updateDoc(doc(db, 'quiz_questions', editingId), data);
      } else {
        await addDoc(collection(db, 'quiz_questions'), data);
      }
      setEditingId(null);
      setFormData({});
    } catch (error) {
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, 'quiz_questions');
    }
  };

  const handleDelete = async (id: string, type: 'letters' | 'words' | 'quiz') => {
    if (!confirm("Are you sure you want to delete this?")) return;
    const path = type === 'letters' ? 'hangul_letters' : type === 'words' ? 'words' : 'quiz_questions';
    try {
      await deleteDoc(doc(db, path, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8">
      <div className="bg-zinc-900 border border-white/10 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-zinc-900/50">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            Admin Panel
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-white/60 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex border-b border-white/10">
          <button
            onClick={() => { setActiveTab('letters'); setEditingId(null); setFormData({}); }}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-all ${activeTab === 'letters' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-white/40 hover:text-white/60'}`}
          >
            Letters
          </button>
          <button
            onClick={() => { setActiveTab('words'); setEditingId(null); setFormData({}); }}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-all ${activeTab === 'words' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-white/40 hover:text-white/60'}`}
          >
            Words
          </button>
          <button
            onClick={() => { setActiveTab('quiz'); setEditingId(null); setFormData({}); }}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-all ${activeTab === 'quiz' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-white/40 hover:text-white/60'}`}
          >
            Quiz
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Form Section */}
          <form onSubmit={activeTab === 'letters' ? handleSaveLetter : activeTab === 'words' ? handleSaveWord : handleSaveQuiz} className="bg-white/5 p-6 rounded-2xl border border-white/5 space-y-4">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              {editingId ? <Edit2 size={18} /> : <Plus size={18} />}
              {editingId ? 'Edit' : 'Add New'} {activeTab === 'letters' ? 'Letter' : activeTab === 'words' ? 'Word' : 'Quiz Question'}
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeTab === 'letters' && (
                <>
                  <input
                    placeholder="Korean Character"
                    value={formData.char || ''}
                    onChange={e => setFormData({ ...formData, char: e.target.value })}
                    className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all"
                    required
                  />
                  <input
                    placeholder="Romanization"
                    value={formData.romanization || ''}
                    onChange={e => setFormData({ ...formData, romanization: e.target.value })}
                    className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all"
                    required
                  />
                  <input
                    placeholder="Sinhala"
                    value={formData.sinhala || ''}
                    onChange={e => setFormData({ ...formData, sinhala: e.target.value })}
                    className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all"
                    required
                  />
                  <select
                    value={formData.category || ''}
                    onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
                    className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all"
                    required
                  >
                    <option value="" disabled>Select Category</option>
                    <option value="consonant">Consonant</option>
                    <option value="vowel">Vowel</option>
                    <option value="syllable">Syllable</option>
                  </select>
                </>
              )}

              {activeTab === 'words' && (
                <>
                  <input
                    placeholder="Korean Word"
                    value={formData.korean || ''}
                    onChange={e => setFormData({ ...formData, korean: e.target.value })}
                    className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none transition-all"
                    required
                  />
                  <input
                    placeholder="Sinhala Meaning"
                    value={formData.sinhala || ''}
                    onChange={e => setFormData({ ...formData, sinhala: e.target.value })}
                    className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none transition-all"
                    required
                  />
                  <input
                    placeholder="Sinhala Pronunciation"
                    value={formData.pronunciation || ''}
                    onChange={e => setFormData({ ...formData, pronunciation: e.target.value })}
                    className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none transition-all"
                    required
                  />
                  <div className="flex items-center gap-2 px-4 py-3 bg-black/40 border border-white/10 rounded-xl">
                    <input
                      type="checkbox"
                      id="isTypingWord"
                      checked={formData.isTypingWord || false}
                      onChange={e => setFormData({ ...formData, isTypingWord: e.target.checked })}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <label htmlFor="isTypingWord" className="text-sm text-white/60">Typing Practice Word</label>
                  </div>
                </>
              )}

              {activeTab === 'quiz' && (
                <>
                  <input
                    placeholder="Question (Korean Letter)"
                    value={formData.question || ''}
                    onChange={e => setFormData({ ...formData, question: e.target.value })}
                    className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none transition-all"
                    required
                  />
                  <input
                    placeholder="Correct Answer (Sinhala)"
                    value={formData.correctAnswer || ''}
                    onChange={e => setFormData({ ...formData, correctAnswer: e.target.value })}
                    className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none transition-all"
                    required
                  />
                  <input
                    placeholder="Options (Comma separated, e.g., අ, ආ, ඇ, ඈ)"
                    value={formData.optionsString || (formData.options?.join(', ') || '')}
                    onChange={e => setFormData({ ...formData, optionsString: e.target.value })}
                    className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none transition-all sm:col-span-2"
                    required
                  />
                </>
              )}

              <input
                placeholder="Audio URL (optional)"
                value={formData.audioUrl || ''}
                onChange={e => setFormData({ ...formData, audioUrl: e.target.value })}
                className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none transition-all sm:col-span-2"
              />
            </div>

            <div className="flex gap-2 justify-end">
              {editingId && (
                <button
                  type="button"
                  onClick={() => { setEditingId(null); setFormData({}); }}
                  className="px-6 py-2 rounded-xl text-white/60 hover:text-white transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className={`px-8 py-2 rounded-xl text-white font-bold flex items-center gap-2 shadow-lg transition-all ${activeTab === 'letters' ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20' : activeTab === 'words' ? 'bg-cyan-500 hover:bg-cyan-600 shadow-cyan-500/20' : 'bg-purple-500 hover:bg-purple-600 shadow-purple-500/20'}`}
              >
                <Save size={18} />
                {editingId ? 'Update' : 'Save'}
              </button>
            </div>
          </form>

          {/* List Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white/60 uppercase tracking-widest">
              Existing {activeTab === 'letters' ? 'Letters' : activeTab === 'words' ? 'Words' : 'Quiz Questions'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(activeTab === 'letters' ? letters : activeTab === 'words' ? words : quizQuestions).map((item: any) => (
                <div key={item.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between group hover:border-white/20 transition-all">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-white">
                      {activeTab === 'letters' ? item.char : activeTab === 'words' ? item.korean : item.question}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-sm text-white/80">
                        {activeTab === 'quiz' ? item.correctAnswer : item.sinhala}
                      </span>
                      <span className="text-xs text-white/40">
                        {activeTab === 'letters' ? item.romanization : activeTab === 'words' ? item.pronunciation : item.options?.join(', ')}
                        {activeTab === 'words' && item.isTypingWord && <span className="ml-2 text-cyan-400 font-bold">[Typing]</span>}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => { setEditingId(item.id); setFormData(item); }}
                      className="p-2 hover:bg-white/10 rounded-lg text-white/60 hover:text-emerald-400 transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, activeTab)}
                      className="p-2 hover:bg-white/10 rounded-lg text-white/60 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
