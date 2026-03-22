import { Link } from 'react-router-dom';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { useAuthState } from 'react-firebase-hooks/auth';
import { LogIn, LogOut, User, Shield, Menu, X, Volume2, Hash, MessageSquare } from 'lucide-react';
import { useAdmin } from '../hooks/useAdmin';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  onAdminClick: () => void;
  onProgressClick: () => void;
}

export default function Navbar({ onAdminClick, onProgressClick }: NavbarProps) {
  const [user] = useAuthState(auth);
  const { isAdmin } = useAdmin();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = () => signOut(auth);

  return (
    <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-white text-xl">
            한
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent hidden sm:block">
            Hangul Sinhala
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-4">
          <Link 
            to="/listening" 
            className="flex items-center gap-2 px-4 py-2 hover:bg-white/5 rounded-full transition-all text-sm font-bold text-orange-400"
          >
            <Volume2 size={18} />
            <span>EPS Listening</span>
          </Link>
          <Link 
            to="/numbers" 
            className="flex items-center gap-2 px-4 py-2 hover:bg-white/5 rounded-full transition-all text-sm font-bold text-indigo-400"
          >
            <Hash size={18} />
            <span>Numbers 1–1000</span>
          </Link>
          <Link 
            to="/reviews" 
            className="flex items-center gap-2 px-4 py-2 hover:bg-white/5 rounded-full transition-all text-sm font-bold text-yellow-400"
          >
            <MessageSquare size={18} />
            <span>Reviews</span>
          </Link>
          {user ? (
            <>
              {isAdmin && (
                <button
                  onClick={onAdminClick}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors text-emerald-400"
                  title="Admin Panel"
                >
                  <Shield size={20} />
                </button>
              )}
              <button
                onClick={onProgressClick}
                className="p-2 hover:bg-white/5 rounded-full transition-colors text-cyan-400"
                title="My Progress"
              >
                <User size={20} />
              </button>
              <div className="flex flex-col items-end">
                <span className="text-xs text-white/60">Logged in as</span>
                <span className="text-sm font-medium text-white">{user.displayName}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full transition-all text-sm font-medium border border-white/10"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button
              onClick={handleLogin}
              className="flex items-center gap-2 px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full transition-all text-sm font-bold shadow-lg shadow-emerald-500/20"
            >
              <LogIn size={16} />
              Login with Google
            </button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden p-2 hover:bg-white/5 rounded-lg text-white/60"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-zinc-900/95 border-t border-white/5 mt-4 rounded-2xl"
          >
            <div className="p-4 flex flex-col gap-4">
              <Link
                to="/listening"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl text-orange-400 font-bold transition-colors"
              >
                <Volume2 size={20} />
                EPS Listening
              </Link>
              <Link
                to="/numbers"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl text-indigo-400 font-bold transition-colors"
              >
                <Hash size={20} />
                Numbers 1–1000
              </Link>
              <Link
                to="/reviews"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl text-yellow-400 font-bold transition-colors"
              >
                <MessageSquare size={20} />
                Reviews
              </Link>
              {user ? (
                <>
                  <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                    <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400">
                      <User size={20} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-white/40">Logged in as</span>
                      <span className="text-sm font-bold text-white">{user.displayName}</span>
                    </div>
                  </div>
                  
                  {isAdmin && (
                    <button
                      onClick={() => { onAdminClick(); setIsMenuOpen(false); }}
                      className="flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl text-emerald-400 font-bold transition-colors"
                    >
                      <Shield size={20} />
                      Admin Panel
                    </button>
                  )}
                  
                  <button
                    onClick={() => { onProgressClick(); setIsMenuOpen(false); }}
                    className="flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl text-cyan-400 font-bold transition-colors"
                  >
                    <User size={20} />
                    My Progress
                  </button>
                  
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl text-red-400 font-bold transition-colors"
                  >
                    <LogOut size={20} />
                    Logout
                  </button>
                </>
              ) : (
                <button
                  onClick={handleLogin}
                  className="flex items-center justify-center gap-2 p-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition-all"
                >
                  <LogIn size={20} />
                  Login with Google
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
