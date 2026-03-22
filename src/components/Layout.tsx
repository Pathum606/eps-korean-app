import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Navbar from './Navbar';
import { ArrowLeft } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  onAdminClick: () => void;
  onProgressClick: () => void;
}

export default function Layout({ children, onAdminClick, onProgressClick }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-white font-sans selection:bg-emerald-500/30 overflow-y-auto">
      <Navbar 
        onAdminClick={onAdminClick} 
        onProgressClick={onProgressClick} 
      />

      <main className="flex-1 pt-[20px] pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6 flex items-center justify-between">
            {!isHome && (
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-xl transition-all border border-white/5 group"
              >
                <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                <span className="font-bold text-sm">Back</span>
              </button>
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {children}
            </motion.div>
          </AnimatePresence>

          {/* Footer inside scrollable area */}
          <footer className="py-12 mt-12 border-t border-white/5 text-center space-y-4">
            <div className="flex items-center justify-center gap-2 opacity-40">
              <div className="w-6 h-6 bg-emerald-500 rounded flex items-center justify-center font-bold text-white text-xs">한</div>
              <span className="font-bold text-sm">Hangul Sinhala</span>
            </div>
            <p className="text-white/20 text-xs uppercase tracking-widest font-bold">
              Made for Korean Learners in Sri Lanka
            </p>
            <div className="pt-4 flex justify-center gap-6">
              <Link to="/about" className="text-white/20 hover:text-indigo-400 text-xs font-bold uppercase tracking-widest transition-colors">
                About
              </Link>
              <Link to="/contact" className="text-white/20 hover:text-orange-400 text-xs font-bold uppercase tracking-widest transition-colors">
                Contact
              </Link>
              <Link to="/terms" className="text-white/20 hover:text-emerald-400 text-xs font-bold uppercase tracking-widest transition-colors">
                Terms & Conditions
              </Link>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
