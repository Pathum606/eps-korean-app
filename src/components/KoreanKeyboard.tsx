import React from 'react';
import { motion } from 'motion/react';

interface KoreanKeyboardProps {
  onInput: (char: string) => void;
  onDelete: () => void;
}

interface KeyProps {
  char: string;
  onClick: () => void;
  className?: string;
  key?: string;
}

const Key = ({ char, onClick, className = "" }: KeyProps) => (
  <motion.button
    whileTap={{ scale: 0.9 }}
    onClick={onClick}
    className={`h-12 sm:h-14 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg flex items-center justify-center text-lg font-bold text-white transition-all ${className}`}
  >
    {char}
  </motion.button>
);

export default function KoreanKeyboard({ onInput, onDelete }: KoreanKeyboardProps) {
  const consonants = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const vowels = ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'];
  const doubleConsonants = ['ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ'];
  const doubleVowels = ['ㅐ', 'ㅒ', 'ㅔ', 'ㅖ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅢ'];

  return (
    <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-4 sm:p-6 space-y-4 shadow-2xl">
      <div className="grid grid-cols-7 sm:grid-cols-10 gap-2">
        {consonants.map(c => <Key key={c} char={c} onClick={() => onInput(c)} />)}
        {doubleConsonants.map(c => <Key key={c} char={c} onClick={() => onInput(c)} className="text-emerald-400" />)}
      </div>
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {vowels.map(v => <Key key={v} char={v} onClick={() => onInput(v)} />)}
        {doubleVowels.map(v => <Key key={v} char={v} onClick={() => onInput(v)} className="text-cyan-400" />)}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Key char="Space" onClick={() => onInput(' ')} className="text-sm uppercase tracking-widest" />
        <Key char="Delete" onClick={onDelete} className="text-sm uppercase tracking-widest bg-red-500/20 border-red-500/30 hover:bg-red-500/30 text-red-400" />
      </div>
    </div>
  );
}
