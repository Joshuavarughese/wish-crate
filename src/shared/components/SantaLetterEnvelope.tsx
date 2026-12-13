import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MailOpen, Sparkles, X, Star } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playMagicSparkle } from '../utils/sound';

interface SantaLetterEnvelopeProps {
  kidName: string;
  age: number;
  greeting: string;
  body: string;
  signedBy: string;
  variant?: 'santa' | 'personal';
  fromLabel?: string;
  onOpened?: () => void;
}

export const SantaLetterEnvelope: React.FC<SantaLetterEnvelopeProps> = ({
  kidName,
  age,
  greeting,
  body,
  signedBy,
  variant = 'santa',
  fromLabel,
  onOpened,
}) => {
  const isPersonal = variant === 'personal';
  const envBg = isPersonal ? '#1e3a8a' : '#7f1d1d';
  const sideFoldBg = isPersonal ? '#1e40af' : '#991b1b';
  const bottomFoldBg = isPersonal
    ? 'linear-gradient(180deg, #2563eb 0%, #1e3a8a 100%)'
    : 'linear-gradient(180deg, #b91c1c 0%, #7f1d1d 100%)';
  const topFlapBg = isPersonal
    ? 'linear-gradient(180deg, #3b82f6 0%, #1e40af 100%)'
    : 'linear-gradient(180deg, #dc2626 0%, #991b1b 100%)';
  const stampText = isPersonal
    ? `SPECIAL LETTER FROM ${(fromLabel || signedBy).toUpperCase()}`
    : 'OFFICIAL NORTH POLE BIRTHDAY POST';
  const [flapOpen, setFlapOpen] = useState(false);
  const [letterFullScreen, setLetterFullScreen] = useState(false);

  const handleOpen = () => {
    setFlapOpen(true);
    playMagicSparkle();
    confetti({
      particleCount: 70,
      spread: 85,
      origin: { y: 0.6 },
      colors: ['#ffd970', '#dc2626', '#ffffff'],
    });
    setTimeout(() => {
      setLetterFullScreen(true);
      onOpened?.();
    }, 340);
  };

  const handleClose = () => {
    setLetterFullScreen(false);
    setTimeout(() => {
      setFlapOpen(false);
    }, 250);
  };

  return (
    <>
      {/* REAL PROPORTIONED ENVELOPE */}
      <div
        style={{
          width: '100%',
          maxWidth: '390px',
          margin: '0 auto',
          perspective: '1000px',
        }}
      >
        <motion.div
          onClick={handleOpen}
          whileHover={{ scale: 1.03, y: -4 }}
          whileTap={{ scale: 0.98 }}
          style={{
            position: 'relative',
            width: '100%',
            height: '240px',
            background: envBg,
            borderRadius: '14px',
            border: '2px solid rgba(255, 217, 112, 0.6)',
            boxShadow: '0 24px 55px rgba(0, 0, 0, 0.6)',
            cursor: 'pointer',
            overflow: 'hidden',
          }}
        >
          {/* Inner Parchment Peek */}
          <motion.div
            animate={{ y: flapOpen ? -45 : 10 }}
            transition={{ duration: 0.35 }}
            style={{
              position: 'absolute',
              left: '18px',
              right: '18px',
              top: '24px',
              height: '160px',
              background: '#fef3c7',
              borderRadius: '8px',
              border: '1px solid #d97706',
              zIndex: 2,
            }}
          />

          {/* Left Envelope Side Fold */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: sideFoldBg,
              clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
              zIndex: 4,
            }}
          />

          {/* Right Envelope Side Fold */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: sideFoldBg,
              clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
              zIndex: 4,
            }}
          />

          {/* Bottom Envelope Pocket Fold */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: bottomFoldBg,
              clipPath: 'polygon(0 100%, 50% 44%, 100% 100%)',
              borderTop: '1px solid rgba(255, 217, 112, 0.4)',
              zIndex: 5,
            }}
          />

          {/* Top Triangular Flap */}
          <motion.div
            animate={{ rotateX: flapOpen ? 180 : 0 }}
            transition={{ duration: 0.4 }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '132px',
              background: topFlapBg,
              clipPath: 'polygon(0 0, 50% 100%, 100% 0)',
              transformOrigin: 'top center',
              zIndex: flapOpen ? 1 : 6,
            }}
          />

          {/* Golden Wax Seal & Label */}
          <div
            style={{
              position: 'relative',
              zIndex: 7,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              paddingTop: '28px',
            }}
          >
            <motion.div
              animate={{ scale: [1, 1.09, 1] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'radial-gradient(circle at 30% 30%, #fef08a, #d97706)',
                border: '3px solid #fffbeb',
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.5)',
                display: 'grid',
                placeItems: 'center',
                color: isPersonal ? '#1e3a8a' : '#7f1d1d',
              }}
            >
              <MailOpen size={24} />
            </motion.div>

            <div style={{ textAlign: 'center' }}>
              <p
                className="font-storybook"
                style={{
                  color: '#fffbeb',
                  fontSize: '1.08rem',
                  fontWeight: 700,
                }}
              >
                {fromLabel ? `From: ${fromLabel}` : `To: ${kidName} (Age ${age})`}
              </p>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.8rem',
                  color: '#ffd970',
                  fontWeight: 600,
                }}
              >
                <Sparkles size={13} /> Tap Wax Seal to Open Full Letter
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* FULL-SCREEN POP-OUT LETTER MODAL (PORTALED TO BODY) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {letterFullScreen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={handleClose}
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 9999,
                  background: 'rgba(18, 8, 28, 0.86)',
                  backdropFilter: 'blur(14px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '20px',
                  pointerEvents: 'auto',
                }}
              >
                <motion.div
                  initial={{ scale: 0.72, y: 80, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.78, y: 60, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 170, damping: 20 }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    width: 'min(760px, 100%)',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    background: 'linear-gradient(180deg, #fff9fb 0%, #fce7f3 100%)',
                    color: '#4a1533',
                    borderRadius: '26px',
                    border: '4px solid #f472b6',
                    boxShadow:
                      '0 32px 80px rgba(0, 0, 0, 0.75), 0 0 60px rgba(244, 114, 182, 0.35)',
                    padding: 'clamp(26px, 5vw, 50px)',
                    position: 'relative',
                    textAlign: 'left',
                  }}
                >
                  {/* Close Button */}
                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close Letter"
                    style={{
                      position: 'absolute',
                      top: '18px',
                      right: '18px',
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      border: '2px solid #f9a8d4',
                      background: '#be185d',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={20} />
                  </button>

                  {/* Header */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '12px',
                      borderBottom: '2px dashed rgba(190, 24, 93, 0.25)',
                      paddingBottom: '16px',
                      marginBottom: '24px',
                      paddingRight: '44px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Star size={20} color="#db2777" fill="#db2777" />
                      <span
                        className="font-storybook"
                        style={{
                          fontSize: '0.88rem',
                          fontWeight: 800,
                          letterSpacing: '0.08em',
                          color: '#9d174d',
                        }}
                      >
                        {stampText}
                      </span>
                    </div>
                    <span
                      style={{
                        background: '#be185d',
                        color: '#fff',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        padding: '4px 12px',
                        borderRadius: '999px',
                      }}
                    >
                      AGE {age} PRINCESS VIP
                    </span>
                  </div>

                  <h2
                    className="font-storybook"
                    style={{
                      fontSize: 'clamp(1.65rem, 3.5vw, 2.25rem)',
                      color: '#9d174d',
                      marginBottom: '18px',
                      fontWeight: 800,
                    }}
                  >
                    {greeting}
                  </h2>

                  <p
                    style={{
                      fontSize: 'clamp(1.04rem, 2vw, 1.2rem)',
                      lineHeight: 1.85,
                      color: '#500724',
                      marginBottom: '30px',
                    }}
                  >
                    {body}
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '16px',
                      borderTop: '2px dashed rgba(190, 24, 93, 0.25)',
                      paddingTop: '18px',
                    }}
                  >
                    <div>
                      <p
                        className="font-storybook"
                        style={{
                          fontWeight: 800,
                          color: '#9d174d',
                          fontSize: '1.12rem',
                        }}
                      >
                        With Christmas Magic &amp; Love,
                      </p>
                      <p style={{ color: '#831843', fontWeight: 700, fontSize: '1rem' }}>
                        {signedBy}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="btn-gold"
                      onClick={handleClose}
                      style={{
                        padding: '11px 24px',
                        borderRadius: '999px',
                        fontSize: '0.95rem',
                      }}
                    >
                      Back to 3D Wonderland
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
