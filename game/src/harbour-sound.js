// Harbour sound: tiny WebAudio blips for cast, bite, hook, catch and snap, no audio files.
export function createSoundBank() {
  let context = null;
  function tone(freq, seconds, type) {
    try {
      context = context || new (window.AudioContext || window.webkitAudioContext)();
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + seconds);
      osc.connect(gain).connect(context.destination);
      osc.start(); osc.stop(context.currentTime + seconds);
    } catch { /* sound is optional */ }
  }
  return {
    cast: () => tone(520, 0.18, 'triangle'),
    bite: () => tone(880, 0.16, 'square'),
    hook: () => tone(660, 0.22, 'triangle'),
    catch: () => { tone(523, 0.2); setTimeout(() => tone(784, 0.3), 120); },
    snap: () => tone(160, 0.35, 'sawtooth'),
  };
}
