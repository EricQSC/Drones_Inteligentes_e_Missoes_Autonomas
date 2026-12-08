// Efeitos sonoros e música gerados com WebAudio (sem ficheiros externos). Respeita a opção de silenciar.
import SaveManager from './SaveManager.js';

class SfxManager {
  ctx = null; engine = null; timer = null; step = 0;

  init() { // deve ser chamado após um gesto do utilizador (política dos browsers)
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ctx = new AC(); }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  get on() { return SaveManager.load().sound; }

  tone(f, d = 0.15, type = 'square', v = 0.08, to = null) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + d);
  }
  play(name) {
    const seq = (notes, type = 'triangle') => notes.forEach((f, i) => setTimeout(() => this.tone(f, 0.14, type), i * 110));
    ({
      click: () => this.tone(600, 0.07),
      collect: () => seq([520, 780]),
      deliver: () => seq([523, 659, 784, 1047]),
      hit: () => this.tone(180, 0.3, 'sawtooth', 0.15, 40),
      low: () => this.tone(900, 0.1, 'square', 0.06),
      win: () => seq([523, 659, 784, 1047, 1319]),
      lose: () => seq([400, 330, 260, 180], 'sawtooth'),
    })[name]?.();
  }
  // Som do motor: frequência e volume variam com a velocidade (r = 0..1)
  startEngine() {
    if (!this.ctx || this.engine) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = 60; g.gain.value = 0;
    o.connect(g).connect(this.ctx.destination); o.start(); this.engine = { o, g };
  }
  setEngine(r) {
    if (!this.engine) return; const t = this.ctx.currentTime;
    this.engine.o.frequency.setTargetAtTime(60 + r * 90, t, 0.1);
    this.engine.g.gain.setTargetAtTime(this.on ? 0.015 + r * 0.03 : 0, t, 0.1);
  }
  stopEngine() { if (this.engine) { this.engine.o.stop(); this.engine = null; } }
  startMusic() {
    if (this.timer) return;
    const notes = [220, 262, 330, 262, 196, 247, 294, 247];
    this.timer = setInterval(() => this.tone(notes[this.step++ % notes.length], 0.35, 'triangle', 0.03), 400);
  }
}
export default new SfxManager();
