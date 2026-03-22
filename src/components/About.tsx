import React from 'react';
import { motion } from 'motion/react';
import { User, Target, Sparkles, Heart, Globe, Code2 } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-16"
      >
        {/* Hero Section */}
        <div className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 rounded-full border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest">
            <Sparkles size={14} />
            Our Story
          </div>
          <h1 className="text-4xl sm:text-7xl font-black tracking-tight leading-tight">
            About This <span className="text-indigo-400 text-glow-indigo">Application</span>
          </h1>
          <p className="text-white/60 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
            This Korean learning web application was developed using modern AI technologies 
            to help students in Sri Lanka learn Korean easily and effectively.
          </p>
        </div>

        {/* Developer Section */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-black border border-white/10 rounded-[2.5rem] p-8 sm:p-12">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="absolute -inset-2 bg-indigo-500/20 rounded-full blur-xl"></div>
                <img
                  src="https://picsum.photos/seed/imantha/400/400"
                  alt="Imantha Pathum"
                  className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full shadow-2xl object-cover border-4 border-white/10"
                  referrerPolicy="no-referrer"
                />
              </div>

              <h2 className="text-3xl font-bold text-white mb-1">Imantha Pathum</h2>
              <p className="text-indigo-400 font-bold uppercase tracking-widest text-sm mb-4">Developer</p>

              <p className="text-white/60 leading-relaxed max-w-2xl mx-auto mb-6">
                This system was developed using AI technology to help students learn Korean for free. 
                I created this system to support students who are preparing for the Korean (EPS) exam, 
                aiming to bridge the gap between technology and education for Sri Lankan learners.
              </p>

              <div className="flex items-center gap-2 text-white/40 text-sm font-mono">
                <Code2 size={16} />
                Built with AI & Modern Web Tech
              </div>
            </div>
          </div>
        </div>

        {/* Purpose & Vision Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-6">
            <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400">
              <Target size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">Our Purpose</h2>
            <ul className="space-y-4">
              {[
                "To provide a simple learning platform",
                "To help students practice Korean language",
                "To give free access to quality education"
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-white/60">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-2 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-6">
            <div className="w-12 h-12 bg-cyan-500/20 rounded-2xl flex items-center justify-center text-cyan-400">
              <Globe size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">Our Vision</h2>
            <p className="text-white/60 leading-relaxed">
              To make Korean language learning easier and accessible for everyone in Sri Lanka. 
              We believe that quality education should not be a privilege, but a right for all motivated learners.
            </p>
          </section>
        </div>

        {/* Special Note */}
        <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-[2.5rem] p-8 sm:p-12 text-center space-y-6">
          <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 mx-auto">
            <Heart size={32} />
          </div>
          <h2 className="text-3xl font-bold text-white">Special Note</h2>
          <p className="text-2xl text-indigo-400 font-black uppercase tracking-tight">
            100% Free Forever
          </p>
          <p className="text-white/60 max-w-2xl mx-auto leading-relaxed">
            This system is created with the intention of helping learners. 
            No money is charged from any user. We are committed to keeping this platform free and open for everyone.
          </p>
        </div>

        {/* Footer Message */}
        <div className="text-center py-12 border-t border-white/5">
          <p className="text-white/40 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2">
            Thank you for learning with us 🇰🇷
          </p>
          <p className="text-white/20 text-xs mt-2">
            © 2026 Korean Learning System
          </p>
        </div>
      </motion.div>
    </div>
  );
}
