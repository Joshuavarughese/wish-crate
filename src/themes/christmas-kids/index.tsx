import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Music,
  Pause,
  Star,
  Flame,
  PartyPopper,
  ChevronDown,
  CheckCircle2,
  Gift,
  ShieldCheck,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { ChristmasScene } from './components/three/ChristmasScene';
import { GiftUnwrapCards } from '../../shared/components/GiftUnwrapCards';
import { SantaLetterEnvelope } from '../../shared/components/SantaLetterEnvelope';
import { OrnamentMemoryGame } from './components/OrnamentMemoryGame';
import { CelebrationConfig } from '../../shared/types/celebration';
import {
  playJingleBell,
  playMagicSparkle,
  startBirthdaySongAuto,
  toggleBirthdaySong,
} from '../../shared/utils/sound';

export interface ChristmasKidsThemeProps {
  config: CelebrationConfig;
}

export const ChristmasKidsTheme: React.FC<ChristmasKidsThemeProps> = ({ config: cfg }) => {
  const [replaySleighKey, setReplaySleighKey] = useState(0);
  const [songPlaying, setSongPlaying] = useState(false);

  const [starLit, setStarLit] = useState(false);
  const [niceListStamped, setNiceListStamped] = useState(false);
  const [openedWishIds, setOpenedWishIds] = useState<number[]>([]);
  const [candlesLit, setCandlesLit] = useState(true);
  const [surpriseRevealed, setSurpriseRevealed] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    const cleanup = startBirthdaySongAuto(
      cfg.birthdaySongUrl,
      () => setSongPlaying(true),
      () => setSongPlaying(false)
    );
    return cleanup;
  }, [cfg.birthdaySongUrl]);

  const allWishesOpened = openedWishIds.length >= cfg.familyWishes.length;
  const starsCollected =
    (starLit ? 1 : 0) + (niceListStamped ? 1 : 0) + (allWishesOpened ? 1 : 0);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3500);
  };

  const fireConfetti = () => {
    confetti({
      particleCount: 95,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#ffd970', '#dc2626', '#10b981', '#ffffff', '#60a5fa'],
    });
  };

  const handleSleighLanded = () => {
    showToast(`Ho Ho Ho! Santa & Rudolph arrived for ${cfg.kidName}'s Birthday!`);
    confetti({
      particleCount: 65,
      spread: 85,
      origin: { y: 0.55 },
      colors: ['#ffd970', '#dc2626', '#ffffff'],
    });
  };

  const handleReplaySleigh = () => {
    setReplaySleighKey((k) => k + 1);
    playJingleBell();
    showToast('Here comes Santa on his sleigh!');
  };

  const handleToggleSong = () => {
    const nowPlaying = toggleBirthdaySong(cfg.birthdaySongUrl, () => {
      setSongPlaying(false);
    });
    setSongPlaying(nowPlaying);
    if (nowPlaying) {
      fireConfetti();
      showToast(`Playing Happy Birthday Funk for ${cfg.kidName}!`);
    } else {
      showToast('Birthday song paused');
    }
  };

  const handleLightTreeStar = () => {
    if (!starLit) {
      setStarLit(true);
      showToast(`Star 1/3 Unlocked! ${cfg.kidName} lit the North Pole Tree!`);
    } else {
      showToast('Jingle Bells! The Christmas Tree sparkles!');
    }
    playJingleBell();
    fireConfetti();
  };

  const handleStampNiceList = () => {
    if (!niceListStamped) {
      setNiceListStamped(true);
      showToast(`Star 2/3 Unlocked! ${cfg.kidName} is on the Super-Nice List!`);
    } else {
      showToast(`${cfg.kidName} is officially Super-Nice!`);
    }
    playMagicSparkle();
    fireConfetti();
  };

  const handleOpenWish = (id: number) => {
    if (!openedWishIds.includes(id)) {
      const next = [...openedWishIds, id];
      setOpenedWishIds(next);
      if (next.length === cfg.familyWishes.length) {
        showToast('Star 3/3 Unlocked! All Birthday Wishes unwrapped!');
      } else {
        showToast(
          `Unwrapped ${next.length} of ${cfg.familyWishes.length} Birthday Wishes!`
        );
      }
    }
  };

  const handleToggleCandles = () => {
    setCandlesLit((prev) => {
      const next = !prev;
      if (!next) {
        setSurpriseRevealed(true);
        showToast(`Happy ${cfg.age}th Birthday, ${cfg.kidName}!`);
        fireConfetti();
      } else {
        showToast('Birthday candles relit!');
      }
      return next;
    });
  };

  return (
    <div>
      {/* 3D Interactive Christmas Wonderland */}
      <ChristmasScene
        kidName={cfg.kidName}
        photoUrl={cfg.photoPath}
        treeTheme={cfg.treeTheme}
        starLit={starLit}
        candlesLit={candlesLit}
        replaySleighKey={replaySleighKey}
        onSleighLanded={handleSleighLanded}
        onTreeStarClick={handleLightTreeStar}
        onToggleCandles={handleToggleCandles}
        onCelebrationBurst={(label) => {
          showToast(label);
          fireConfetti();
        }}
      />

      {/* Top Quest Bar */}
      <header className="top-nav glass-festive">
        <div className="nav-brand">
          <Sparkles size={20} color="#ffd970" />
          <span className="font-display">
            {cfg.kidName}&apos;s {cfg.age}th Birthday
          </span>
        </div>

        <div className="nav-actions">
          <div
            className="btn-glass"
            style={{
              padding: '6px 12px',
              borderRadius: '999px',
              fontSize: '0.82rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              cursor: 'default',
            }}
          >
            {[0, 1, 2].map((idx) => (
              <Star
                key={idx}
                size={14}
                color="#ffd970"
                fill={idx < starsCollected ? '#ffd970' : 'transparent'}
              />
            ))}
            <span style={{ fontWeight: 700, color: '#fff6d1' }}>
              {starsCollected}/3
            </span>
          </div>

          <button
            type="button"
            className="btn-glass"
            style={{
              padding: '7px 12px',
              borderRadius: '999px',
              fontSize: '0.8rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
            onClick={handleReplaySleigh}
          >
            <RotateCcw size={14} color="#ffd970" />
            <span>Replay Sleigh</span>
          </button>

          <button
            type="button"
            className="btn-gold"
            style={{
              padding: '7px 14px',
              borderRadius: '999px',
              fontSize: '0.8rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
            onClick={handleToggleSong}
          >
            {songPlaying ? <Pause size={14} /> : <Music size={14} />}
            <span>{songPlaying ? 'Pause' : 'Birthday Song'}</span>
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast-banner font-display"
            initial={{ opacity: 0, y: -16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.9 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scrollable Story Overlay */}
      <main className="story-overlay">
        {/* INTRO SCENE: PURE 3D SCENE ONLY */}
        <section
          className="story-section"
          style={{
            alignItems: 'flex-end',
            justifyContent: 'center',
            paddingBottom: '26px',
          }}
        >
          <motion.div
            className="interactive"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.7 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <button
              type="button"
              className="btn-gold"
              style={{
                padding: '10px 20px',
                borderRadius: '999px',
                fontSize: '0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
              }}
              onClick={handleLightTreeStar}
            >
              {starLit ? <CheckCircle2 size={16} /> : <Star size={16} />}
              {starLit ? 'Tree Star Lit!' : 'Light Tree Star'}
            </button>

            <a
              href="#chapter-letter"
              className="btn-glass"
              style={{
                padding: '10px 18px',
                borderRadius: '999px',
                fontSize: '0.9rem',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              Scroll Down <ChevronDown size={16} />
            </a>
          </motion.div>
        </section>

        {/* CHAPTER 1: POP-OUT LETTERS (SANTA + PERSONAL) */}
        <section id="chapter-letter" className="story-section section-left">
          <motion.div
            className="glass-festive interactive"
            style={{
              maxWidth: '500px',
              width: '100%',
              padding: '28px 24px',
              borderRadius: '28px',
              textAlign: 'center',
            }}
            initial={{ opacity: 0, x: -36 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
          >
            <div className="pill-badge">
              <Sparkles size={14} />
              <span>North Pole &amp; Family Mail</span>
            </div>

            <h2
              className="font-display text-gold-gradient"
              style={{ fontSize: '1.7rem', marginBottom: '18px' }}
            >
              Two Special Letters for {cfg.kidName}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <SantaLetterEnvelope
                kidName={cfg.kidName}
                age={cfg.age}
                greeting={cfg.santaLetterGreeting}
                body={cfg.santaLetterBody}
                signedBy="Santa Claus & Rudolph"
                variant="santa"
                onOpened={() =>
                  showToast(`Santa's Birthday Letter opened for ${cfg.kidName}!`)
                }
              />

              <SantaLetterEnvelope
                kidName={cfg.kidName}
                age={cfg.age}
                greeting={cfg.personalLetterGreeting}
                body={cfg.personalLetterBody}
                signedBy={cfg.personalLetterFrom}
                fromLabel={cfg.personalLetterFrom}
                variant="personal"
                onOpened={() =>
                  showToast(`Special Letter from ${cfg.personalLetterFrom} opened!`)
                }
              />
            </div>
          </motion.div>
        </section>

        {/* CHAPTER 2: REAL KID PHOTO + NICE LIST */}
        <section className="story-section section-right">
          <motion.div
            className="photo-spotlight-card glass-festive interactive"
            style={{ maxWidth: '420px', padding: '26px' }}
            initial={{ opacity: 0, x: 36 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65 }}
          >
            <div className="pill-badge">
              <ShieldCheck size={14} />
              <span>Super-Nice List Check</span>
            </div>

            <div
              className="golden-photo-frame animate-float-slow"
              style={{ width: '195px', height: '195px' }}
            >
              <img src={cfg.photoPath} alt={cfg.kidName} />
              <div className="age-crown-badge font-display">
                Turning {cfg.age}!
              </div>
            </div>

            <h2
              className="font-display text-gold-gradient"
              style={{ fontSize: '1.75rem', marginBottom: '10px' }}
            >
              {cfg.kidName} Is a Superstar!
            </h2>

            <ul
              style={{
                textAlign: 'left',
                listStyle: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '7px',
                marginBottom: '18px',
                color: '#e2e8f0',
                fontSize: '0.88rem',
              }}
            >
              {cfg.niceListReasons.map((reason, idx) => (
                <li
                  key={idx}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}
                >
                  <Star
                    size={15}
                    color="#ffd970"
                    fill="#ffd970"
                    style={{ flexShrink: 0, marginTop: '3px' }}
                  />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="btn-gold"
              style={{
                padding: '10px 20px',
                borderRadius: '999px',
                fontSize: '0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
              }}
              onClick={handleStampNiceList}
            >
              {niceListStamped ? (
                <>
                  <CheckCircle2 size={16} /> Verified! (2/3)
                </>
              ) : (
                <>
                  <ShieldCheck size={16} /> Stamp Nice-List Seal!
                </>
              )}
            </button>
          </motion.div>
        </section>

        {/* CHAPTER 3: REAL FAMILY & SANTA WISHES */}
        <section className="story-section section-left">
          <motion.div
            className="glass-festive-red interactive"
            style={{
              maxWidth: '520px',
              width: '100%',
              padding: '28px',
              borderRadius: '28px',
            }}
            initial={{ opacity: 0, x: -36 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65 }}
          >
            <div className="pill-badge">
              <Gift size={14} />
              <span>Special Birthday Boxes</span>
            </div>

            <h2
              className="font-storybook text-gold-gradient"
              style={{ fontSize: '1.65rem', marginBottom: '8px' }}
            >
              Unwrap Family Wishes, {cfg.kidName}!
            </h2>

            <p style={{ color: '#fffbeb', lineHeight: 1.55, fontSize: '0.92rem' }}>
              Tap each gift box to read who sent you love today!
            </p>

            <GiftUnwrapCards
              wishes={cfg.familyWishes}
              openedIds={openedWishIds}
              onOpenWish={handleOpenWish}
            />
          </motion.div>
        </section>

        {/* CHAPTER 4: BIRTHDAY BIBLE WISH / BLESSING */}
        <section className="story-section section-right">
          <motion.div
            className="glass-festive interactive"
            style={{
              maxWidth: '450px',
              width: '100%',
              padding: '30px',
              borderRadius: '28px',
              textAlign: 'center',
            }}
            initial={{ opacity: 0, x: 36 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65 }}
          >
            <div className="pill-badge">
              <BookOpen size={14} />
              <span>Birthday Bible Blessing</span>
            </div>

            <h2
              className="font-storybook text-gold-gradient"
              style={{ fontSize: '1.6rem', marginBottom: '14px' }}
            >
              A Prayer for Your {cfg.age}th Year
            </h2>

            <blockquote
              style={{
                fontSize: '1.02rem',
                lineHeight: 1.7,
                color: '#fffbeb',
                fontStyle: 'italic',
                padding: '16px',
                borderRadius: '18px',
                background: 'rgba(255, 217, 112, 0.08)',
                border: '1px solid rgba(255, 217, 112, 0.3)',
                marginBottom: '12px',
              }}
            >
              &ldquo;{cfg.bibleVerse}&rdquo;
              <footer
                className="font-storybook"
                style={{
                  marginTop: '10px',
                  fontStyle: 'normal',
                  fontWeight: 700,
                  color: '#ffd970',
                  fontSize: '0.9rem',
                }}
              >
                — {cfg.bibleReference}
              </footer>
            </blockquote>

            <p style={{ color: '#dbeafe', fontSize: '0.9rem', lineHeight: 1.55 }}>
              {cfg.bibleBlessingNote}
            </p>
          </motion.div>
        </section>

        {/* CHAPTER 5: BLOW OUT CANDLES & REVEAL THE GRAND SURPRISE */}
        <section className="story-section section-center">
          <motion.div
            className="glass-festive interactive"
            style={{
              maxWidth: '560px',
              width: '100%',
              padding: '32px 28px',
              borderRadius: '30px',
              textAlign: 'center',
            }}
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65 }}
          >
            <div className="pill-badge">
              <Flame size={14} />
              <span>Grand Birthday Finale</span>
            </div>

            <h2
              className="font-display text-gold-gradient"
              style={{ fontSize: 'clamp(1.8rem, 3.6vw, 2.5rem)', marginBottom: '10px' }}
            >
              Make a Wish &amp; Blow Out the Candles!
            </h2>

            <p style={{ color: '#dbeafe', lineHeight: 1.6, marginBottom: '20px', fontSize: '0.95rem' }}>
              You&apos;ve collected <strong>{starsCollected} of 3</strong> Birthday
              Stars! Blow out the 3D cake candles to unlock your surprise.
            </p>

            <div className="cta-row" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                className="btn-gold"
                style={{
                  padding: '12px 22px',
                  borderRadius: '999px',
                  fontSize: '0.95rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                }}
                onClick={() => {
                  playMagicSparkle();
                  handleToggleCandles();
                }}
              >
                <Flame size={17} />
                {candlesLit ? 'Blow Out Candles & Reveal!' : 'Relight Candles'}
              </button>

              <button
                type="button"
                className="btn-glass"
                style={{
                  padding: '12px 20px',
                  borderRadius: '999px',
                  fontSize: '0.92rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                }}
                onClick={handleToggleSong}
              >
                <PartyPopper size={17} color="#ffd970" />
                {songPlaying ? 'Pause Birthday Tune' : 'Play Birthday Tune'}
              </button>
            </div>

            <AnimatePresence>
              {surpriseRevealed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  style={{
                    marginTop: '22px',
                    padding: '20px',
                    borderRadius: '20px',
                    background:
                      'linear-gradient(145deg, rgba(185, 28, 28, 0.55), rgba(146, 64, 14, 0.55))',
                    border: '1px solid rgba(255, 217, 112, 0.55)',
                  }}
                >
                  <h3
                    className="font-display text-gold-gradient"
                    style={{ fontSize: '1.45rem', marginBottom: '6px' }}
                  >
                    {cfg.grandSurpriseTitle}
                  </h3>
                  <p style={{ color: '#fffbeb', lineHeight: 1.55, marginBottom: '8px', fontSize: '0.95rem' }}>
                    {cfg.grandSurpriseMessage}
                  </p>
                  <p style={{ color: '#fde68a', fontSize: '0.85rem', fontWeight: 700 }}>
                    With love, {cfg.signedBy}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* CHAPTER 6: PRINCESS CHRISTMAS MEMORY GAME */}
        <section className="story-section section-center">
          <motion.div
            className="glass-festive interactive"
            style={{
              maxWidth: '580px',
              width: '100%',
              padding: '28px 22px',
              borderRadius: '30px',
            }}
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65 }}
          >
            <OrnamentMemoryGame kidName={cfg.kidName} />
          </motion.div>
        </section>
      </main>
    </div>
  );
};

export default ChristmasKidsTheme;
