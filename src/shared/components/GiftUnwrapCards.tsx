import React from 'react';
import { motion } from 'framer-motion';
import { Gift, Heart, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { FamilyWish } from '../types/celebration';
import { playGiftPop } from '../utils/sound';

interface GiftUnwrapCardsProps {
  wishes: FamilyWish[];
  openedIds: number[];
  onOpenWish: (id: number) => void;
}

export const GiftUnwrapCards: React.FC<GiftUnwrapCardsProps> = ({
  wishes,
  openedIds,
  onOpenWish,
}) => {
  const handleOpen = (id: number) => {
    playGiftPop();
    confetti({
      particleCount: 60,
      spread: 80,
      origin: { y: 0.65 },
      colors: ['#ffd970', '#ef4444', '#10b981', '#ffffff'],
    });
    onOpenWish(id);
  };

  return (
    <div className="gift-grid">
      {wishes.map((item) => {
        const isOpen = openedIds.includes(item.id);
        return (
          <motion.button
            key={item.id}
            type="button"
            className="gift-card"
            style={{ background: item.boxColor }}
            whileHover={{ y: -5, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleOpen(item.id)}
          >
            {!isOpen ? (
              <div className="gift-closed">
                <div className="gift-icon-wrap">
                  <Gift size={32} color={item.ribbonColor} />
                </div>
                <span className="font-display" style={{ fontSize: '1.08rem', color: '#fff' }}>
                  From {item.from}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.82)' }}>
                  Tap to unwrap!
                </span>
              </div>
            ) : (
              <motion.div
                className="gift-opened"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <div className="gift-badge">
                  <Heart size={12} fill="#ffd970" color="#ffd970" />
                  <span>{item.from}</span>
                </div>
                <p
                  style={{
                    fontSize: '0.86rem',
                    color: '#fffbeb',
                    lineHeight: 1.45,
                    fontWeight: 500,
                  }}
                >
                  &ldquo;{item.message}&rdquo;
                </p>
                <span
                  style={{
                    fontSize: '0.72rem',
                    color: '#fde68a',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Sparkles size={12} /> Unwrapped!
                </span>
              </motion.div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
};
