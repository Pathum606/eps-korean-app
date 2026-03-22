import React from 'react';
import { motion } from 'motion/react';
import { Shield, CheckCircle, Info, AlertCircle, BookOpen, Heart } from 'lucide-react';

export default function TermsAndConditions() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-12"
      >
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-full border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest">
            <Shield size={14} />
            Legal Information
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight">
            Terms & <span className="text-emerald-400">Conditions</span>
          </h1>
          <p className="text-white/40 text-lg max-w-2xl mx-auto">
            Welcome to our Korean Learning System. Please read these terms carefully before using our platform.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Section 1: Free Usage */}
          <section className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-4 hover:border-emerald-500/30 transition-colors group">
            <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <CheckCircle size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">1. Free Usage</h2>
            <p className="text-white/60 leading-relaxed">
              This platform is <span className="text-emerald-400 font-bold">100% free</span> for all users. 
              We do not charge any fees for using this system. Our mission is to make Korean language learning accessible to everyone.
            </p>
          </section>

          {/* Section 2: Educational Purpose */}
          <section className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-4 hover:border-cyan-500/30 transition-colors group">
            <div className="w-12 h-12 bg-cyan-500/20 rounded-2xl flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
              <BookOpen size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">2. Educational Purpose</h2>
            <p className="text-white/60 leading-relaxed">
              This system is developed only for <span className="text-cyan-400 font-bold">educational purposes</span>. 
              Users can use it to practice Korean language skills including listening, reading, and typing for EPS exam preparation.
            </p>
          </section>

          {/* Section 3: No Payment Required */}
          <section className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-4 hover:border-orange-500/30 transition-colors group">
            <div className="w-12 h-12 bg-orange-500/20 rounded-2xl flex items-center justify-center text-orange-400 group-hover:scale-110 transition-transform">
              <AlertCircle size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">3. No Payment Required</h2>
            <ul className="space-y-2 text-white/60">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-orange-400 rounded-full" />
                No payments are required
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-orange-400 rounded-full" />
                No hidden charges
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-orange-400 rounded-full" />
                No subscriptions
              </li>
            </ul>
          </section>

          {/* Section 4: User Responsibility */}
          <section className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-4 hover:border-indigo-500/30 transition-colors group">
            <div className="w-12 h-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <Heart size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">4. User Responsibility</h2>
            <p className="text-white/60 leading-relaxed">
              Users must use this system respectfully and only for learning purposes. 
              Any misuse of the platform or its content is strictly prohibited.
            </p>
          </section>
        </div>

        {/* Section 5 & 6: Updates & Disclaimer */}
        <div className="space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <Info className="text-emerald-400" />
              5. Updates & Improvements
            </h2>
            <p className="text-white/60 leading-relaxed">
              We may update or improve this system at any time to provide a better learning experience. 
              New features, lessons, and practice materials will be added periodically.
            </p>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-[2rem] p-8">
            <h2 className="text-2xl font-bold text-emerald-400 mb-4 flex items-center gap-3">
              <AlertCircle />
              6. Disclaimer
            </h2>
            <p className="text-emerald-400/80 leading-relaxed font-medium">
              This is not an official EPS system, but a practice platform designed to help students prepare. 
              We do not guarantee exam results, but we provide the tools to help you succeed.
            </p>
          </div>
        </div>

        {/* Footer Message */}
        <div className="text-center py-12 border-t border-white/5">
          <p className="text-white/40 font-bold uppercase tracking-widest text-sm">
            Thank you for using our platform.
          </p>
          <p className="text-white/20 text-xs mt-2">
            Last Updated: March 2026
          </p>
        </div>
      </motion.div>
    </div>
  );
}
