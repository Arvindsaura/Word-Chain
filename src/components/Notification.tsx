'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

export default function Notification() {
  const notification = useGameStore((s) => s.notification);

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -40, scale: 0.95 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className="
            fixed top-10 left-1/2 -translate-x-1/2 z-[100]
            bg-white text-black rounded-card
            px-8 py-4 text-sm font-bold uppercase tracking-widest
            max-w-[340px] text-center
            border-2 border-black
          "
        >
          {notification}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
