// Real MP3 Birthday Song player + Festive Sound Effects with Web Audio fallback

let audioCtx: AudioContext | null = null;
let songAudio: HTMLAudioElement | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startTime: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.14
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playMagicSparkle() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
  notes.forEach((freq, i) => {
    playTone(freq, now + i * 0.05, 0.42, 'triangle', 0.1);
  });
}

export function playJingleBell() {
  // Try real sleigh-bell sound effect first, fallback to synthesized bells
  try {
    const bell = new Audio(
      'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'
    );
    bell.volume = 0.45;
    bell.play().catch(() => playSynthBell());
  } catch {
    playSynthBell();
  }
}

function playSynthBell() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [1318.5, 1567.98, 2093.0].forEach((freq, i) => {
    playTone(freq, now + i * 0.03, 0.35, 'sine', 0.09);
  });
}

export function playGiftPop() {
  try {
    const pop = new Audio(
      'https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3'
    );
    pop.volume = 0.5;
    pop.play().catch(() => playSynthPop());
  } catch {
    playSynthPop();
  }
}

function playSynthPop() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(392.0, now, 0.15, 'triangle', 0.15);
  playTone(523.25, now + 0.06, 0.25, 'triangle', 0.15);
  playTone(783.99, now + 0.12, 0.4, 'sine', 0.12);
}

export function playHappyBirthdayChime() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const melody: Array<[number, number, number]> = [
    [261.63, 0.0, 0.25],
    [261.63, 0.28, 0.22],
    [293.66, 0.55, 0.45],
    [261.63, 1.05, 0.45],
    [349.23, 1.55, 0.45],
    [329.63, 2.05, 0.8],
  ];
  melody.forEach(([freq, offset, dur]) => {
    playTone(freq * 2, now + offset, dur, 'triangle', 0.1);
  });
}

/**
 * Plays or pauses the real Birthday Song MP3 URL from config.
 * Returns the new playing state (true = playing, false = paused).
 */
export function toggleBirthdaySong(
  url: string,
  onEnded?: () => void
): boolean {
  if (!songAudio || songAudio.src !== url) {
    if (songAudio) {
      songAudio.pause();
    }
    songAudio = new Audio(url);
    songAudio.volume = 0.72;
    songAudio.onended = () => {
      onEnded?.();
    };
  }

  if (songAudio.paused) {
    songAudio.play().catch(() => {
      // Fallback chime if browser blocks or offline
      playHappyBirthdayChime();
    });
    return true;
  } else {
    songAudio.pause();
    return false;
  }
}

/**
 * Plays a real festive birthday fanfare / wish sound from the web
 * (with Web Audio fallback if offline/blocked).
 */
export function playBirthdayWishSound() {
  playJingleBell();
  try {
    const cheer = new Audio(
      'https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3'
    );
    cheer.volume = 0.55;
    cheer.play().catch(() => playMagicSparkle());
  } catch {
    playMagicSparkle();
  }
}

/**
 * Attempts to auto-play the Birthday Song immediately on load.
 * If browser autoplay policy blocks it, attaches a one-time listener
 * on the first user gesture so it starts automatically without asking.
 */
export function startBirthdaySongAuto(
  url: string,
  onStarted?: () => void,
  onEnded?: () => void
): () => void {
  if (!songAudio || songAudio.src !== url) {
    if (songAudio) songAudio.pause();
    songAudio = new Audio(url);
    songAudio.preload = 'auto';
    songAudio.volume = 0.68;
    songAudio.loop = true;
    songAudio.load();
  }

  songAudio.onended = () => onEnded?.();
  songAudio.onplay = () => onStarted?.();

  let active = true;
  const events = [
    'pointerdown',
    'click',
    'touchstart',
    'touchend',
    'keydown',
    'wheel',
    'scroll',
  ] as const;

  const removeListeners = () => {
    active = false;
    events.forEach((ev) => window.removeEventListener(ev, unlock));
  };

  const unlock = () => {
    if (!active || !songAudio) return;
    if (!songAudio.paused) {
      removeListeners();
      return;
    }
    songAudio
      .play()
      .then(() => {
        onStarted?.();
        removeListeners();
      })
      .catch(() => {
        // Keep listeners until a valid user-activation gesture succeeds
      });
  };

  if (songAudio.paused) {
    songAudio
      .play()
      .then(() => {
        onStarted?.();
      })
      .catch(() => {
        if (!active) return;
        events.forEach((ev) =>
          window.addEventListener(ev, unlock, { passive: true })
        );
      });
  } else {
    onStarted?.();
  }

  return removeListeners;
}
