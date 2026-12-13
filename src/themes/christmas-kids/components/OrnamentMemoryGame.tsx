import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Crown,
  Cake,
  Snowflake,
  Star,
  Gift,
  Heart,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { playGiftPop, playMagicSparkle } from '../../../shared/utils/sound';

interface CardItem {
  uid: number;
  pairId: string;
  label: string;
  bg: string;
  matched: boolean;
}

const CARD_PAIRS = [
  { pairId: 'crown', label: 'Princess Crown', bg: 'linear-gradient(135deg, #ec4899, #be185d)' },
  { pairId: 'cake', label: 'Birthday Cake', bg: 'linear-gradient(135deg, #f472b6, #db2777)' },
  { pairId: 'snow', label: 'Winter Magic', bg: 'linear-gradient(135deg, #a855f7, #7e22ce)' },
  { pairId: 'star', label: 'Golden Star', bg: 'linear-gradient(135deg, #f59e0b, #b45309)' },
  { pairId: 'gift', label: 'Surprise Gift', bg: 'linear-gradient(135deg, #e11d48, #9f1239)' },
  { pairId: 'heart', label: 'Warm Love', bg: 'linear-gradient(135deg, #fb7185, #be123c)' },
];

function createShuffledDeck(): CardItem[] {
  const doubled = [...CARD_PAIRS, ...CARD_PAIRS].map((item, idx) => ({
    uid: idx,
    pairId: item.pairId,
    label: item.label,
    bg: item.bg,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

function renderCardIcon(pairId: string) {
  const props = { size: 30, color: '#fffbeb' };
  switch (pairId) {
    case 'crown':
      return <Crown {...props} />;
    case 'cake':
      return <Cake {...props} />;
    case 'snow':
      return <Snowflake {...props} />;
    case 'star':
      return <Star {...props} fill="#fef08a" />;
    case 'gift':
      return <Gift {...props} />;
    default:
      return <Heart {...props} fill="#fbcfe8" />;
  }
}

export const OrnamentMemoryGame: React.FC<{ kidName: string }> = ({ kidName }) => {
  const [deck, setDeck] = useState<CardItem[]>(() => createShuffledDeck());
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const matchedCount = deck.filter((c) => c.matched).length / 2;
  const isWon = matchedCount === CARD_PAIRS.length;

  useEffect(() => {
    if (isWon) {
      playMagicSparkle();
      confetti({
        particleCount: 90,
        spread: 95,
        origin: { y: 0.65 },
        colors: ['#f472b6', '#ffd970', '#c084fc', '#ffffff'],
      });
    }
  }, [isWon]);

  const handleCardClick = (index: number) => {
    if (locked || flippedIndices.includes(index) || deck[index].matched) return;

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [first, second] = nextFlipped;
      if (deck[first].pairId === deck[second].pairId) {
        playGiftPop();
        setDeck((prev) =>
          prev.map((card, i) =>
            i === first || i === second ? { ...card, matched: true } : card
          )
        );
        setFlippedIndices([]);
      } else {
        setLocked(true);
        setTimeout(() => {
          setFlippedIndices([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  const resetGame = () => {
    setDeck(createShuffledDeck());
    setFlippedIndices([]);
    setMoves(0);
    setLocked(false);
    playMagicSparkle();
  };

  return (
    <div style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={20} color="#f472b6" />
          <span className="font-display" style={{ fontSize: '1.22rem', color: '#fff1f2' }}>
            Christmas Ornament Match
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.88rem', fontWeight: 700 }}>
          <span style={{ color: '#fbcfe8' }}>
            Pairs: {matchedCount}/{CARD_PAIRS.length}
          </span>
          <span style={{ color: '#ffd970' }}>Moves: {moves}</span>
          <button
            type="button"
            className="btn-glass"
            onClick={resetGame}
            style={{
              padding: '5px 11px',
              borderRadius: '999px',
              fontSize: '0.78rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <RotateCcw size={12} /> Reset
          </button>
        </div>
      </div>

      {/* 4x3 Card Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '10px',
        }}
      >
        {deck.map((card, idx) => {
          const isRevealed = card.matched || flippedIndices.includes(idx);
          return (
            <motion.button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(idx)}
              whileHover={!isRevealed ? { scale: 1.04, y: -2 } : undefined}
              whileTap={!isRevealed ? { scale: 0.96 } : undefined}
              animate={{ rotateY: isRevealed ? 180 : 0 }}
              transition={{ duration: 0.35 }}
              style={{
                aspectRatio: '1 / 1.08',
                borderRadius: '16px',
                border: card.matched
                  ? '2px solid #ffd970'
                  : '1px solid rgba(251, 207, 232, 0.45)',
                background: isRevealed
                  ? card.bg
                  : 'linear-gradient(145deg, rgba(131, 24, 67, 0.78), rgba(76, 29, 149, 0.78))',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: isRevealed ? 'default' : 'pointer',
                boxShadow: card.matched
                  ? '0 0 20px rgba(255, 217, 112, 0.4)'
                  : '0 8px 20px rgba(0, 0, 0, 0.35)',
                padding: '6px',
              }}
            >
              <div style={{ transform: isRevealed ? 'rotateY(180deg)' : 'none' }}>
                {isRevealed ? (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {renderCardIcon(card.pairId)}
                    <span
                      style={{
                        fontSize: '0.66rem',
                        color: '#fff',
                        fontWeight: 700,
                        lineHeight: 1.1,
                      }}
                    >
                      {card.label}
                    </span>
                  </div>
                ) : (
                  <Sparkles size={22} color="#fbcfe8" />
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Win Banner */}
      {isWon && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            marginTop: '16px',
            padding: '16px',
            borderRadius: '18px',
            background: 'linear-gradient(135deg, rgba(219, 39, 119, 0.55), rgba(147, 51, 234, 0.55))',
            border: '1px solid rgba(255, 217, 112, 0.6)',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Trophy size={22} color="#ffd970" />
            <span className="font-display text-gold-gradient" style={{ fontSize: '1.3rem' }}>
              You Matched Every Ornament, {kidName}!
            </span>
          </div>
          <p style={{ color: '#fce7f3', fontSize: '0.88rem' }}>
            Completed in {moves} moves! You&apos;re a Christmas Memory Star!
          </p>
        </motion.div>
      )}
    </div>
  );
};
