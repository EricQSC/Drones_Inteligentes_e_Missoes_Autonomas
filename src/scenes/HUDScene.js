
// HUD sobreposta à GameScene: bateria (verde/amarelo/vermelho), pontuação, tempo, objetivo e posição (x, y).
export default class HUDScene extends Phaser.Scene {
  constructor() { super('HUDScene'); }
  create() {
    const st = { fontFamily: 'Arial', fontSize: '18px', color: '#fff', backgroundColor: '#1b2a41cc', padding: { x: 8, y: 4 } };
    this.g = this.add.graphics();
    this.tBat = this.add.text(150, 10, '', st);
    this.tScore = this.add.text(250, 10, '', st);
    this.tTime = this.add.text(380, 10, '', st);
    this.tPos = this.add.text(950, 10, '', st).setOrigin(1, 0);
    this.tObj = this.add.text(480, 525, '', st).setOrigin(0.5, 1);
    this.tAp = this.add.text(480, 50, '', { ...st, backgroundColor: '#1565c0' }).setOrigin(0.5, 0);
    const gs = this.scene.get('GameScene');
    gs.events.on('hud', this.onData, this);
    this.events.once('shutdown', () => gs.events.off('hud', this.onData, this));
  }
  onData(d) {
    const col = d.battery > 50 ? 0x43a047 : d.battery > 25 ? 0xfbc02d : 0xe53935;
    this.g.clear().fillStyle(0x1b2a41, 0.8).fillRect(10, 10, 132, 28).fillStyle(col).fillRect(14, 14, 124 * d.battery / 100, 20);
    this.tBat.setText(`🔋 ${Math.round(d.battery)}%`);
    this.tScore.setText(`★ ${d.score}`);
    this.tTime.setText(`⏱ ${Math.max(0, Math.ceil(d.timeLeft))}s`);
    this.tPos.setText(`📍 (${Math.round(d.x)}, ${Math.round(d.y)})`);
    this.tObj.setText(d.objective);
    this.tAp.setText(d.autopilot ? 'PILOTO AUTOMÁTICO' : '').setVisible(d.autopilot);
  }
}
