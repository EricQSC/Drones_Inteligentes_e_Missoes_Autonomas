import SaveManager from '../utils/SaveManager.js';
import { LEVELS } from '../utils/levels.js';

// Resultados: pontuação final, recorde, jogar novamente / próximo nível / menu.
export default class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOverScene'); }
  init(d) { this.r = d; }
  create() {
    const r = this.r, best = SaveManager.load().best[r.level] || 0;
    this.add.image(480, 270, 'bg');
    this.add.rectangle(480, 270, 560, 420, 0x1b2a41, 0.92).setStrokeStyle(3, 0x4fc3f7);
    this.add.text(480, 110, r.won ? 'Missão concluída!' : 'Missão falhada', { fontFamily: 'Arial', fontSize: '42px', color: r.won ? '#a5d6a7' : '#ef9a9a', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(480, 175, r.reason, { fontFamily: 'Arial', fontSize: '20px', color: '#cfd8dc' }).setOrigin(0.5);
    this.add.text(480, 250, `Pontuação: ${r.score}\nEntregas: ${r.delivered}/${r.total}   Colisões: ${r.collisions}\nBateria: ${Math.round(r.battery)}%   Tempo restante: ${Math.max(0, Math.round(r.timeLeft))}s\nRecorde: ${best}`,
      { fontFamily: 'Arial', fontSize: '22px', color: '#fff', align: 'center', lineSpacing: 10 }).setOrigin(0.5);
    const btn = (x, y, t, fn) => {
      const b = this.add.text(x, y, t, { fontFamily: 'Arial', fontSize: '22px', color: '#fff', backgroundColor: '#1565c0', padding: { x: 14, y: 8 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      b.on('pointerover', () => b.setBackgroundColor('#4fc3f7')); b.on('pointerout', () => b.setBackgroundColor('#1565c0')); b.on('pointerdown', fn);
    };
    btn(350, 410, 'Jogar novamente', () => this.scene.start('GameScene', { level: r.level }));
    btn(610, 410, 'Menu', () => this.scene.start('MenuScene'));
    if (r.won && LEVELS[r.level + 1]) btn(480, 340 + 130, 'Próximo nível ▶', () => this.scene.start('GameScene', { level: r.level + 1 }));
  }
}
