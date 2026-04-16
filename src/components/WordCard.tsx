'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface WordCardProps {
  word: string;
  index: number;
}

export default function WordCard({ word, index }: WordCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: 'easeOut' }}
      className="
        bg-dark border border-white/10 rounded-card
        px-6 py-4 text-center
        font-montserrat font-semibold text-white uppercase text-base
        tracking-[0.2em]
      "
    >
      {word}
    </motion.div>
  );
}

interface WordChainListProps {
  words: string[];
}

export function WordChainList({ words }: WordChainListProps) {
  return (
    <div className="flex flex-col gap-3 w-full overflow-y-auto max-h-[50vh] px-2 py-4 scrollbar-thin">
      <AnimatePresence>
        {words.map((word, i) => (
          <WordCard key={`${word}-${i}`} word={word} index={i} />
        ))}
      </AnimatePresence>
    </div>
  );
}
