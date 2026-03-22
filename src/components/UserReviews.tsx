import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, MessageSquare, Send, User, Calendar, Quote, StarHalf } from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';

interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: any;
}

export default function UserReviews() {
  const [user] = useAuthState(auth);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'reviews'), orderBy('date', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReviews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
    });
    return unsubscribe;
  }, []);

  const averageRating = reviews.length > 0 
    ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length 
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        name: name.trim() || 'Anonymous',
        rating,
        comment: comment.trim(),
        date: new Date().toISOString(),
        createdAt: serverTimestamp()
      });
      setComment('');
      setName('');
      setRating(5);
      setShowForm(false);
    } catch (error) {
      console.error('Error adding review:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (count: number, size = 20, interactive = false) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && setRating(star)}
            onMouseEnter={() => interactive && setHoverRating(star)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            className={`transition-all ${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
          >
            <Star
              size={size}
              className={`
                ${(hoverRating || count) >= star 
                  ? 'fill-yellow-400 text-yellow-400' 
                  : 'text-white/10 fill-white/5'}
                transition-colors
              `}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 space-y-12">
      {/* Header & Stats */}
      <div className="text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500/10 rounded-full border border-yellow-500/20 text-yellow-400 text-xs font-bold uppercase tracking-widest">
            <MessageSquare size={14} />
            User Feedback
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight">
            User <span className="text-yellow-400">Reviews</span>
          </h1>
          <p className="text-white/40 text-lg max-w-2xl mx-auto">
            See what our community thinks about the platform and share your own experience.
          </p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-8 pt-4">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 min-w-[160px] text-center space-y-2">
            <div className="text-4xl font-black text-white flex items-center justify-center gap-2">
              <Star className="fill-yellow-400 text-yellow-400" size={32} />
              {averageRating.toFixed(1)}
            </div>
            <p className="text-white/40 text-sm font-bold uppercase tracking-widest">Average Rating</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 min-w-[160px] text-center space-y-2">
            <div className="text-4xl font-black text-white">
              {reviews.length}
            </div>
            <p className="text-white/40 text-sm font-bold uppercase tracking-widest">Total Reviews</p>
          </div>
        </div>

        {!showForm && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowForm(true)}
            className="px-8 py-4 bg-yellow-500 hover:bg-yellow-600 text-black rounded-2xl font-bold flex items-center gap-2 mx-auto shadow-xl shadow-yellow-500/20 transition-all"
          >
            <Quote size={20} />
            Write a Review
          </motion.button>
        )}
      </div>

      {/* Review Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form 
              onSubmit={handleSubmit}
              className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 space-y-6 max-w-2xl mx-auto"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Share Your Experience</h2>
                <button 
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-white/20 hover:text-white transition-colors"
                >
                  Cancel
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-white/40 uppercase tracking-widest">Your Rating</label>
                  <div className="flex items-center gap-4">
                    {renderStars(rating, 32, true)}
                    <span className="text-yellow-400 font-bold">
                      {rating === 1 && 'Bad'}
                      {rating === 2 && 'Okay'}
                      {rating === 3 && 'Good'}
                      {rating === 4 && 'Great'}
                      {rating === 5 && 'Excellent'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-white/40 uppercase tracking-widest">Your Name (Optional)</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-yellow-500 outline-none transition-all placeholder:text-white/20"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-white/40 uppercase tracking-widest">Your Comment</label>
                  <textarea
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us what you think..."
                    maxLength={500}
                    rows={4}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-yellow-500 outline-none transition-all placeholder:text-white/20 resize-none"
                  />
                  <div className="text-right text-xs text-white/20">
                    {comment.length}/500
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !comment.trim()}
                className="w-full py-4 bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed text-black rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
              >
                {isSubmitting ? (
                  <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                ) : (
                  <>
                    <Send size={20} />
                    Submit Review
                  </>
                )}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reviews List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reviews.map((review, index) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-4 hover:border-white/20 transition-all group"
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                {renderStars(review.rating, 16)}
              </div>
              <div className="text-white/20 text-xs font-mono flex items-center gap-1">
                <Calendar size={12} />
                {new Date(review.date).toLocaleDateString()}
              </div>
            </div>

            <p className="text-white/80 text-lg leading-relaxed italic">
              "{review.comment}"
            </p>

            <div className="flex items-center gap-3 pt-4 border-t border-white/5">
              <div className="w-10 h-10 bg-yellow-500/20 rounded-full flex items-center justify-center text-yellow-400">
                <User size={20} />
              </div>
              <div>
                <p className="font-bold text-white">{review.name}</p>
                <p className="text-white/20 text-xs uppercase tracking-widest font-bold">Verified User</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {reviews.length === 0 && (
        <div className="text-center py-20 bg-white/5 border border-white/10 border-dashed rounded-[3rem]">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto text-white/20 mb-4">
            <MessageSquare size={40} />
          </div>
          <p className="text-xl font-bold text-white">No reviews yet</p>
          <p className="text-white/40">Be the first to share your experience!</p>
        </div>
      )}
    </div>
  );
}
