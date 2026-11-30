export class AudioSystem {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.context = new AudioContext();
    }
    if (this.context && this.context.state === "suspended") this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(frequency = 440, duration = 0.08, volume = 0.035, type = "sine") {
    if (this.muted) return;
    this.unlock();
    if (!this.context) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }

  event(name) {
    const effects = {
      resource: [620, 0.08, 0.025, "triangle"],
      firewood: [180, 0.12, 0.03, "square"],
      food: [420, 0.1, 0.022, "sine"],
      medicine: [760, 0.14, 0.024, "sine"],
      warning: [110, 0.28, 0.04, "sawtooth"],
      complete: [880, 0.35, 0.035, "triangle"],
      failure: [70, 0.5, 0.05, "sawtooth"]
    };
    const effect = effects[name];
    if (effect) this.tone(...effect);
  }
}
