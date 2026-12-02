// Lightweight 8-bit Web Audio synthesizer for Grand Pixel Hotel
const PixelAudio = (() => {
  let ctx = null;
  let enabled = true;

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
    if (!enabled) return;
    const ac = getCtx();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + delay);

    gain.gain.setValueAtTime(volume, ac.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + delay);
    osc.stop(ac.currentTime + delay + duration);
  }

  return {
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    isEnabled() {
      return enabled;
    },
    click() {
      playTone(520, 0.05, 'square', 0.06);
    },
    card() {
      playTone(440, 0.06, 'triangle', 0.08, 0);
      playTone(660, 0.07, 'triangle', 0.07, 0.04);
    },
    coin() {
      playTone(987, 0.07, 'square', 0.06, 0);
      playTone(1318, 0.16, 'square', 0.06, 0.07);
    },
    checkin() {
      playTone(523, 0.08, 'triangle', 0.08, 0);
      playTone(659, 0.08, 'triangle', 0.08, 0.07);
      playTone(784, 0.14, 'triangle', 0.08, 0.14);
    },
    clean() {
      playTone(600, 0.06, 'sine', 0.08, 0);
      playTone(800, 0.06, 'sine', 0.08, 0.05);
      playTone(1040, 0.1, 'sine', 0.08, 0.1);
    },
    error() {
      playTone(220, 0.12, 'sawtooth', 0.07, 0);
      playTone(170, 0.15, 'sawtooth', 0.07, 0.1);
    },
    newDay() {
      playTone(392, 0.09, 'square', 0.05, 0);
      playTone(523, 0.09, 'square', 0.05, 0.09);
      playTone(659, 0.16, 'square', 0.06, 0.18);
    },
    victory() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => playTone(n, 0.16, 'square', 0.07, i * 0.11));
    }
  };
})();
