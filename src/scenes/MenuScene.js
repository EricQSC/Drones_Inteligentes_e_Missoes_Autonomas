import SaveManager from '../utils/SaveManager.js';
import Sfx from '../utils/Sfx.js';
import { LEVELS, DIFFICULTY } from '../utils/levels.js';

// Menu inicial: Jogar | Missões | Instruções | Opções (som) | Recordes
export default class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }
  create() {
    this.add.image(480, 270, 'bg');
    this.input.once('pointerdown', () => { Sfx.init(); Sfx.startMusic(); }); // áudio só após gesto
    const d = this.add.sprite(480, 95, 'drone').setScale(1.6).play('fly');
    this.tweens.add({ targets: d, y: 105, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.inOut' }); // idle animado
    this.add.text(480, 165, 'SkyCourier', { fontFamily: 'Arial Black', fontSize: '60px', color: '#1b2a41' }).setOrigin(0.5);
    this.add.text(480, 208, 'MISSÕES AUTÓNOMAS', { fontFamily: 'Arial', fontSize: '18px', color: '#37474f' }).setOrigin(0.5);

    [['Jogar', () => this.start(1)], ['Missões', () => this.missions()], ['Instruções', () => this.help()],
      ['Opções', () => this.options()], ['Recordes', () => this.records()]]
      .forEach(([t, cb], i) => this.button(480, 255 + i * 48, t, cb));

    this.add.text(12, 520, 'v1.0 · Ulysse Eric Marrocos Cancela · 33135', { fontFamily: 'Arial', fontSize: '13px', color: '#cfd8dc' });
    this.soundBtn = this.button(870, 515, '', () => { this.toggleSound(); }, 150, 30);
    this.refreshSound();
  }
  refreshSound() { this.soundBtn.label.setText(SaveManager.load().sound ? '🔊 Som: ON' : '🔇 Som: OFF'); }
  toggleSound() { SaveManager.update((d) => { d.sound = !d.sound; }); Sfx.init(); Sfx.startMusic(); this.refreshSound(); }

  // Botão com hover e clique
  button(x, y, text, cb, w = 240, h = 38) {
    const bg = this.add.rectangle(0, 0, w, h, 0x1b2a41).setStrokeStyle(2, 0x4fc3f7);
    const label = this.add.text(0, 0, text, { fontFamily: 'Arial', fontSize: '20px', color: '#fff' }).setOrigin(0.5);
    const c = this.add.container(x, y, [bg, label]).setSize(w, h).setInteractive({ useHandCursor: true }).setDepth(20);
    c.on('pointerover', () => bg.setFillStyle(0x4fc3f7)); c.on('pointerout', () => bg.setFillStyle(0x1b2a41));
    c.on('pointerdown', () => { Sfx.init(); Sfx.play('click'); cb(); });
    c.label = label; return c;
  }
  start(level) { this.scene.start('GameScene', { level }); }

  // Painel modal genérico (Missões, Instruções, Opções, Recordes)
  panel(title, body, actions = []) {
    this.pn?.destroy();
    const c = this.pn = this.add.container(0, 0).setDepth(50);
    c.add(this.add.rectangle(480, 270, 960, 540, 0x000000, 0.55).setInteractive());
    c.add(this.add.rectangle(480, 270, 640, 400, 0xeceff1).setStrokeStyle(3, 0x1b2a41));
    c.add(this.add.text(480, 100, title, { fontFamily: 'Arial', fontSize: '30px', color: '#1b2a41', fontStyle: 'bold' }).setOrigin(0.5));
    c.add(this.add.text(480, 150, body, { fontFamily: 'Arial', fontSize: '17px', color: '#263238', align: 'center', wordWrap: { width: 580 } }).setOrigin(0.5, 0));
    actions.forEach((a, i) => c.add(this.button(480, 300 + i * 48, a[0], a[1], 340)));
    c.add(this.button(480, 440, 'Fechar', () => this.pn.destroy(), 160));
  }
  missions() {
    const s = SaveManager.load();
    this.panel('Missões', 'Escolhe uma missão:', Object.entries(LEVELS).map(([k, l]) =>
      [`${k}. ${l.name} ${s.completed.includes(+k) ? '✔' : ''}`, () => this.start(+k)]));
  }
  help() {
    this.panel('Instruções', 'Recolhe as cargas e entrega-as na plataforma verde.\n\n' +
      'Setas / WASD: pilotar · Clique/toque: adicionar waypoint (piloto automático)\nEspaço: cancelar rota · M: som · Esc: menu\n\n' +
      'A bateria gasta-se com o tempo, a carga, os motores e o vento. Recarrega nas estações ⚡.\n' +
      'Evita empilhadores, braços robóticos e drones intrusos. Pontuação: entregas + energia + tempo − colisões.');
  }
  options() {
    const s = SaveManager.load();
    this.panel('Opções', 'Som e dificuldade (consumo de bateria)', [
      [`Som: ${s.sound ? 'ON' : 'OFF'}`, () => { this.toggleSound(); this.options(); }],
      [`Dificuldade: ${DIFFICULTY[s.difficulty].name}`, () => { SaveManager.update((d) => { d.difficulty = (d.difficulty + 1) % 3; }); this.options(); }],
    ]);
  }
  records() {
    const s = SaveManager.load();
    this.panel('Recordes', Object.entries(LEVELS).map(([k, l]) => `Missão ${k} – ${l.name}: ${s.best[k] || 0} pts`).join('\n\n') +
      `\n\nMissões concluídas: ${s.completed.length}/${Object.keys(LEVELS).length}`);
  }
}
