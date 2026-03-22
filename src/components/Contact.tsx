import React from 'react';
import { motion } from 'motion/react';
import { Phone, MapPin, User, MessageCircle, Mail, ArrowRight } from 'lucide-react';

export default function Contact() {
  const phoneNumber = "0711692188";
  const address = "Galewela, Sri Lanka";
  const developer = "Imantha Pathum";

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-12"
      >
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500/10 rounded-full border border-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-widest">
            <MessageCircle size={14} />
            Get In Touch
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight">
            Contact <span className="text-orange-400">Us</span>
          </h1>
          <p className="text-white/40 text-lg max-w-2xl mx-auto">
            If you have any questions, suggestions, or need help, feel free to contact us. We are happy to help you.
          </p>
        </div>

        {/* Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Developer Card */}
          <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-4 hover:border-orange-500/30 transition-all group">
            <div className="w-12 h-12 bg-orange-500/20 rounded-2xl flex items-center justify-center text-orange-400 group-hover:scale-110 transition-transform">
              <User size={24} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest">Developer</h3>
              <p className="text-xl font-bold text-white">{developer}</p>
            </div>
          </div>

          {/* Phone Card */}
          <a 
            href={`tel:${phoneNumber}`}
            className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-4 hover:border-emerald-500/30 transition-all group block"
          >
            <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <Phone size={24} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest">Phone Number</h3>
              <p className="text-xl font-bold text-white">{phoneNumber}</p>
            </div>
          </a>

          {/* Address Card */}
          <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-4 hover:border-cyan-500/30 transition-all group">
            <div className="w-12 h-12 bg-cyan-500/20 rounded-2xl flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
              <MapPin size={24} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest">Address</h3>
              <p className="text-xl font-bold text-white">{address}</p>
            </div>
          </div>
        </div>

        {/* Support Message Section */}
        <div className="relative overflow-hidden bg-gradient-to-br from-orange-500/10 to-emerald-500/10 border border-white/10 rounded-[2.5rem] p-8 sm:p-12">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Mail size={120} />
          </div>
          
          <div className="relative space-y-6">
            <h2 className="text-3xl font-bold text-white">Support & Feedback</h2>
            <p className="text-white/60 text-lg leading-relaxed max-w-2xl">
              You can contact us anytime for support or feedback regarding the system. 
              Whether you've found a bug, have a feature request, or just want to say hello, 
              we're always listening to our community.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <a 
                href={`tel:${phoneNumber}`}
                className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
              >
                <Phone size={18} />
                Call Now
              </a>
              <button className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold border border-white/10 transition-all">
                Send a Message
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Message */}
        <div className="text-center py-12 border-t border-white/5">
          <p className="text-white/40 font-bold uppercase tracking-widest text-sm">
            Thank you for your support!
          </p>
          <p className="text-white/20 text-xs mt-2">
            We usually respond within 24 hours.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
