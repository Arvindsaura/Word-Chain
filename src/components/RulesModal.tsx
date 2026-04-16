'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Card from './Card';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RulesModal({ isOpen, onClose }: RulesModalProps) {
  const rules = [
    { label: "01", title: "The Chain", desc: "Each word must start with the last letter of the previous word." },
    { label: "02", title: "The Goal", desc: "You are assigned a secret target word. If anyone says it, YOU WIN." },
    { label: "03", title: "Accuse", desc: "Think you know someone's target? Accuse them! If correct, they're out." },
    { label: "04", title: "Risk", desc: "If you Accuse wrongly, YOU are eliminated. Last survivor wins." },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/95 z-[100] flex flex-col p-5 overflow-y-auto"
          onClick={onClose}
        >
          <div 
            className="max-w-[400px] mx-auto w-full flex flex-col gap-4 py-10"
            onClick={(e) => e.stopPropagation()}
          >
            <Card
              type="hero"
              color="blue"
              label="How to Play"
              title="Game Rules"
              description="Word Chain + Secret Hunt Mode"
            />

            <span className="card-label px-2">Core Mechanics</span>

            <div className="flex flex-col gap-3">
              {rules.map((rule, i) => (
                <Card
                  key={i}
                  type="player"
                  color="dark"
                  label={rule.label}
                  title={rule.title}
                  description={rule.desc}
                />
              ))}
            </div>

            <button
              onClick={onClose}
              className="mt-10 bg-white text-black font-black py-5 rounded-card uppercase tracking-[0.3em] active:scale-[0.98] transition-all"
            >
              GOT IT
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
