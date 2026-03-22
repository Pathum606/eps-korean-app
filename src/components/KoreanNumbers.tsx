
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Volume2, 
  ArrowLeft, 
  ChevronRight, 
  Hash,
  Info
} from 'lucide-react';
import { generateKoreanNumbers, KoreanNumber } from '../utils/numberGenerator';
import { speakKorean } from '../services/ttsService';

interface KoreanNumbersProps {
  onClose: () => void;
}

const ITEMS_PER_PAGE = 30;

export default function KoreanNumbers({ onClose }: KoreanNumbersProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const loaderRef = useRef<HTMLDivElement>(null);

  // Generate all 1000 numbers once
  const allNumbers = useMemo(() => generateKoreanNumbers(1, 1000), []);

  const filteredNumbers = useMemo(() => {
    if (!searchQuery.trim()) return allNumbers;
    
    const query = searchQuery.toLowerCase().trim();
    return allNumbers.filter(n => {
      const matchesValue = n.value.toString().includes(query);
      const matchesSino = n.sino.hangul.includes(query) || n.sino.roman.includes(query);
      const matchesNative = n.native?.hangul.includes(query) || n.native?.roman.includes(query);
      return matchesValue || matchesSino || matchesNative;
    });
  }, [allNumbers, searchQuery]);

  const visibleNumbers = useMemo(() => {
    return filteredNumbers.slice(0, visibleCount);
  }, [filteredNumbers, visibleCount]);

  // Infinite scroll logic
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && visibleCount < filteredNumbers.length) {
          setVisibleCount(prev => prev + ITEMS_PER_PAGE);
        }
      },
      { threshold: 1.0 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [visibleCount, filteredNumbers.length]);

  // Reset visible count when search changes
  useEffect(() => {
    setVisibleCount(ITEMS_PER_PAGE);
  }, [searchQuery]);

  const handlePlayAudio = (text: string) => {
    speakKorean(text);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="fixed inset-0 z-50 bg-[#050505] flex flex-col"
    >
      {/* Header */}
      <header className="p-6 border-b border-white/10 flex items-center justify-between bg-black/50 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">Korean Numbers 1–1000</h1>
            <p className="text-sm text-white/40">Learn Native and Sino-Korean systems</p>
          </div>
        </div>

        <div className="relative max-w-md w-full hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
          <input 
            type="text"
            placeholder="Search by number or Korean word..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>
      </header>

      {/* Mobile Search */}
      <div className="p-4 md:hidden border-b border-white/10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
          <input 
            type="text"
            placeholder="Search numbers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>
      </div>

      {/* Info Bar */}
      <div className="px-6 py-3 bg-emerald-500/10 border-b border-emerald-500/20 flex items-center gap-3">
        <Info className="w-4 h-4 text-emerald-400" />
        <p className="text-xs text-emerald-400/80">
          <span className="font-bold">Native Korean:</span> Used for counting objects, people, and age (1-99).
          <span className="mx-2">|</span>
          <span className="font-bold">Sino-Korean:</span> Used for dates, money, addresses, and phone numbers (1-1000+).
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {visibleNumbers.map((num) => (
              <motion.div
                key={num.value}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:border-emerald-500/30 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                      <span className="text-lg font-bold text-emerald-400">{num.value}</span>
                    </div>
                    <div className="text-xs text-white/20 uppercase tracking-widest font-bold">Number</div>
                  </div>
                  <button 
                    onClick={() => handlePlayAudio(num.sino.hangul)}
                    className="p-2 bg-white/5 hover:bg-emerald-500/20 rounded-lg transition-colors group-hover:text-emerald-400"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Sino-Korean */}
                  <div>
                    <div className="text-[10px] text-white/20 uppercase tracking-widest mb-1 font-bold">Sino-Korean</div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-white">{num.sino.hangul}</span>
                      <span className="text-sm text-white/40 italic">({num.sino.roman})</span>
                    </div>
                  </div>

                  {/* Native Korean (if applicable) */}
                  {num.native && (
                    <div>
                      <div className="text-[10px] text-white/20 uppercase tracking-widest mb-1 font-bold">Native Korean</div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-emerald-400">{num.native.hangul}</span>
                        <span className="text-sm text-white/40 italic">({num.native.roman})</span>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Loader for infinite scroll */}
        {visibleCount < filteredNumbers.length && (
          <div ref={loaderRef} className="py-12 flex justify-center">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {filteredNumbers.length === 0 && (
          <div className="py-20 text-center">
            <Hash className="w-12 h-12 text-white/10 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white">No numbers found</h3>
            <p className="text-white/40">Try searching for a different number or word</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
