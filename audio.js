// Lightweight 8-bit Web Audio synthesizer + Cozy Hotel Lounge BGM for Grand Pixel Hotel
const PixelAudio = (() => {
  let ctx = null;
  let enabled = true;
  let bgmTimer = null;
  let bgmStep = 0;
  let bgmStarted = false;

  // Cozy 8-bit Hotel Lounge Loop (32 eighth-note steps, Cmaj7 - Am7 - Dm7 - G7)
  // Frequencies in Hz (0 = rest)
  const MELODY = [
    523.25, 0, 659.25, 783.99, 987.77, 0, 783.99, 659.25, // Cmaj7
    523.25, 0, 659.25, 587.33, 523.25, 0, 440.00, 0,      // Am7
    587.33, 0, 698.46, 880.00, 783.99, 0, 698.46, 587.33, // Dm7
    523.25, 587.33, 659.25, 0, 493.88, 0, 392.00, 0       // G7
  ];

  const BASS = [
    130.81, 0, 196.00, 0, 130.81, 0, 196.00, 0, // C3 - G3
    110.00, 0, 164.81, 0, 110.00, 0, 164.81, 0, // A2 - E3
    146.83, 0, 220.00, 0, 146.83, 0, 220.00, 0, // D3 - A3
    98.00,  0, 146.83, 0, 123.47, 0, 196.00, 0  // G2 - D3 - B2 - G3
  ];

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'square', volume = 0.08, delay = 0) {
    if (!enabled || !freq) return;
    const ac = getCtx();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + delay);

    gain.gain.setValueAtTime(volume, ac.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.0008, ac.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + delay);
    osc.stop(ac.currentTime + delay + duration);
  }

  function tickBgm() {
    if (!enabled) return;
    const mFreq = MELODY[bgmStep];
    const bFreq = BASS[bgmStep];
    if (mFreq) playTone(mFreq, 0.22, 'triangle', 0.026, 0);
    if (bFreq) playTone(bFreq, 0.26, 'sine', 0.032, 0);
    bgmStep = (bgmStep + 1) % MELODY.length;
  }

  function startBgm() {
    if (!enabled || bgmTimer) return;
    getCtx();
    bgmStarted = true;
    bgmTimer = setInterval(tickBgm, 270);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  return {
    unlock() {
      if (!bgmStarted && enabled) {
        startBgm();
      } else {
        getCtx();
      }
    },
    toggle() {
      enabled = !enabled;
      if (enabled) {
        startBgm();
      } else {
        stopBgm();
      }
      return enabled;
    },
    isEnabled() {
      return enabled;
    },
    click() {
      playTone(520, 0.05, 'square', 0.05);
    },
    card() {
      playTone(440, 0.06, 'triangle', 0.07, 0);
      playTone(660, 0.07, 'triangle', 0.06, 0.04);
    },
    coin() {
      playTone(987, 0.07, 'square', 0.05, 0);
      playTone(1318, 0.16, 'square', 0.05, 0.07);
    },
    checkin() {
      playTone(523, 0.08, 'triangle', 0.07, 0);
      playTone(659, 0.08, 'triangle', 0.07, 0.07);
      playTone(784, 0.14, 'triangle', 0.07, 0.14);
    },
    clean() {
      playTone(600, 0.06, 'sine', 0.07, 0);
      playTone(800, 0.06, 'sine', 0.07, 0.05);
      playTone(1040, 0.1, 'sine', 0.07, 0.1);
    },
    error() {
      playTone(220, 0.12, 'sawtooth', 0.06, 0);
      playTone(170, 0.15, 'sawtooth', 0.06, 0.1);
    },
    newDay() {
      playTone(392, 0.09, 'square', 0.045, 0);
      playTone(523, 0.09, 'square', 0.045, 0.09);
      playTone(659, 0.16, 'square', 0.055, 0.18);
    },
    victory() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => playTone(n, 0.16, 'square', 0.06, i * 0.11));
    },
    eventThunder() {
      playTone(130, 0.25, 'sawtooth', 0.05, 0);
      playTone(95, 0.35, 'triangle', 0.06, 0.14);
      playTone(75, 0.4, 'sawtooth', 0.04, 0.28);
    },
    eventGood() {
      playTone(587, 0.08, 'triangle', 0.06, 0);
      playTone(784, 0.09, 'triangle', 0.06, 0.07);
      playTone(987, 0.14, 'triangle', 0.06, 0.14);
    },
    eventAlert() {
      playTone(330, 0.1, 'square', 0.05, 0);
      playTone(262, 0.16, 'square', 0.05, 0.12);
    }
  };
})();
