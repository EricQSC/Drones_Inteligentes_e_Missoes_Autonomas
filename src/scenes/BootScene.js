
// Cria uma textura em canvas (todos os gráficos são gerados por código; podem ser trocados por assets/)
const tex = (s, key, w, h, fn) => { const t = s.textures.createCanvas(key, w, h); fn(t.context, w, h); t.refresh(); return t; };

// BootScene: gera os assets e mostra uma barra de pré-carregamento.
export default class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }
  create() {
    const bar = this.add.rectangle(280, 270, 0, 16, 0x4fc3f7).setOrigin(0, 0.5);
    this.add.rectangle(480, 270, 404, 22).setStrokeStyle(2, 0xffffff);
    this.add.text(480, 230, 'A carregar…', { fontFamily: 'Arial', fontSize: '22px', color: '#fff' }).setOrigin(0.5);
    this.tweens.add({ targets: bar, width: 400, duration: 500, onComplete: () => this.scene.start('MenuScene') });

    // Fundo: céu, montanhas e chão industrial
    tex(this, 'bg', 960, 540, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, '#cfe3f1'); g.addColorStop(1, '#eef2f5');
      c.fillStyle = g; c.fillRect(0, 0, 960, 540);
      c.fillStyle = '#b7c5d1'; c.beginPath(); c.moveTo(0, 500);
      [[120, 390], [260, 470], [420, 370], [600, 470], [760, 400], [960, 480], [960, 500]].forEach((p) => c.lineTo(...p));
      c.fill();
      c.fillStyle = '#546e7a'; c.fillRect(30, 455, 100, 45); c.fillRect(840, 430, 40, 70);
      c.fillStyle = '#37474f'; c.fillRect(0, 500, 960, 40);
      c.fillStyle = '#ffca28'; for (let x = 0; x < 960; x += 60) c.fillRect(x, 516, 30, 4);
    });
    // Spritesheet do drone (4 frames de 48x32): rotores a girar
    const d = tex(this, 'drone', 192, 32, (c) => {
      for (let i = 0; i < 4; i++) {
        const o = i * 48, w = [22, 12, 6, 12][i];
        c.fillStyle = '#2b3a55'; c.fillRect(o + 12, 13, 24, 10);
        c.fillStyle = '#4fc3f7'; c.beginPath(); c.arc(o + 24, 24, 4, 0, 7); c.fill();
        c.strokeStyle = '#2b3a55'; c.lineWidth = 3; c.beginPath();
        c.moveTo(o + 12, 15); c.lineTo(o + 5, 8); c.moveTo(o + 36, 15); c.lineTo(o + 43, 8); c.stroke();
        c.fillStyle = '#90a4ae'; c.fillRect(o + 5 - w / 2, 6, w, 3); c.fillRect(o + 43 - w / 2, 6, w, 3);
      }
    });
    for (let i = 0; i < 4; i++) d.add(i, 0, i * 48, 0, 48, 32);
    this.anims.create({ key: 'fly', frames: [0, 1, 2, 3].map((f) => ({ key: 'drone', frame: f })), frameRate: 24, repeat: -1 });

    // Drone intruso (2 frames de 40x24)
    const r = tex(this, 'rogue', 80, 24, (c) => {
      for (let i = 0; i < 2; i++) {
        const o = i * 40; c.fillStyle = '#c62828'; c.fillRect(o + 10, 9, 20, 9);
        c.fillStyle = '#ef9a9a'; const w = i ? 6 : 16; c.fillRect(o + 4 - w / 2, 4, w, 3); c.fillRect(o + 36 - w / 2, 4, w, 3);
      }
    });
    r.add(0, 0, 0, 0, 40, 24); r.add(1, 0, 40, 0, 40, 24);
    this.anims.create({ key: 'rogue-fly', frames: [{ key: 'rogue', frame: 0 }, { key: 'rogue', frame: 1 }], frameRate: 14, repeat: -1 });

    tex(this, 'cargo', 20, 20, (c) => { c.fillStyle = '#a1887f'; c.fillRect(0, 0, 20, 20); c.strokeStyle = '#5d4037'; c.lineWidth = 2; c.strokeRect(1, 1, 18, 18); c.beginPath(); c.moveTo(10, 0); c.lineTo(10, 20); c.stroke(); });
    tex(this, 'pad', 80, 12, (c) => { c.fillStyle = '#2e7d32'; c.fillRect(0, 0, 80, 12); c.fillStyle = '#a5d6a7'; c.fillRect(4, 4, 72, 4); });
    tex(this, 'station', 56, 40, (c) => { c.fillStyle = '#fbc02d'; c.fillRect(0, 8, 56, 32); c.fillStyle = '#333'; c.font = 'bold 26px Arial'; c.fillText('⚡', 14, 34); });
    tex(this, 'forklift', 64, 36, (c) => { c.fillStyle = '#ef6c00'; c.fillRect(8, 8, 44, 20); c.fillRect(40, 0, 8, 30); c.fillStyle = '#212121'; c.fillRect(54, 4, 5, 30); c.beginPath(); c.arc(18, 30, 6, 0, 7); c.arc(42, 30, 6, 0, 7); c.fill(); });
    tex(this, 'arm', 24, 90, (c) => { c.fillStyle = '#f57c00'; c.fillRect(8, 0, 8, 70); c.fillStyle = '#424242'; c.fillRect(2, 66, 20, 14); c.fillRect(0, 78, 8, 12); c.fillRect(16, 78, 8, 12); });
    tex(this, 'wind', 64, 64, (c) => { c.fillStyle = '#64b5f6'; c.fillRect(0, 0, 64, 64); });
  }
}
