import Drone from '../classes/Drone.js';
import Obstacle from '../classes/Obstacle.js';
import WindZone from '../classes/WindZone.js';
import ChargingStation from '../classes/ChargingStation.js';
import WaypointManager from '../classes/WaypointManager.js';
import SaveManager from '../utils/SaveManager.js';
import Sfx from '../utils/Sfx.js';
import { LEVELS, DIFFICULTY } from '../utils/levels.js';


export default class GameScene extends Phaser.Scene {
  constructor() { super('GameScene'); }
  init(d) { this.level = d?.level || 1; this.cfg = LEVELS[this.level]; }

  create() {
    const R = Phaser.Math.RND; // RND só existe depois do arranque do jogo
    this.drain = DIFFICULTY[SaveManager.load().difficulty]?.drain ?? 1;
    this.physics.world.setBounds(0, 0, 960, 500);
    this.add.image(480, 270, 'bg');
    Sfx.init(); Sfx.startEngine(); Sfx.startMusic();
    this.over = false; this.charging = false; this.delivered = 0; this.collisions = 0;
    this.timeLeft = this.cfg.time; this.lastLow = 0; this.placed = [[90, 420]];

    // --- Geração aleatória controlada (posições sorteadas com distância mínima entre elementos) ---
    this.pad = this.physics.add.staticImage(R.between(700, 880), 494, 'pad').setDepth(2);
    this.cargos = this.physics.add.staticGroup();
    for (let i = 0; i < this.cfg.cargos; i++) { const p = this.spot(180, 660, 100, 440); this.cargos.create(p.x, p.y, 'cargo').setDepth(2); }
    this.stations = [];
    for (let i = 0; i < this.cfg.stations; i++) { const p = this.spot(150, 800, 120, 430); this.stations.push(new ChargingStation(this, p.x, p.y)); }
    this.winds = [];
    for (let i = 0; i < this.cfg.winds; i++) {
      const p = this.spot(300, 760, 120, 380, 170);
      this.winds.push(new WindZone(this, p.x, p.y, R.between(160, 240), R.between(120, 200), R.pick([0, 90, 180, 270]), R.between(110, 200)));
    }
    this.obstacles = [];
    for (let i = 0; i < this.cfg.forklifts; i++) this.obstacles.push(new Obstacle(this, this.spot(260, 700, 482, 482, 120).x, 482, 'forklift', R.between(50, 90)));
    for (let i = 0; i < this.cfg.arms; i++) { const p = this.spot(260, 780, 190, 190, 120); this.obstacles.push(new Obstacle(this, p.x, 200, 'arm', R.between(40, 70))); }
    for (let i = 0; i < this.cfg.rogues; i++) { const p = this.spot(300, 700, 100, 340, 90); this.obstacles.push(new Obstacle(this, p.x, p.y, 'rogue', R.between(70, 110))); }
    this.obstacles.forEach((o) => o.setDepth(4));

    // --- Jogador, rota e controlos ---
    this.drone = new Drone(this, 80, 420);
    this.cargoIcon = this.add.image(0, 0, 'cargo').setDepth(9).setVisible(false).setScale(0.6);
    this.wp = new WaypointManager(this);
    this.keys = this.input.keyboard.addKeys({ up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT', w: 'W', a: 'A', s: 'S', d: 'D' });
    this.input.keyboard.on('keydown-SPACE', () => this.wp.clear());
    this.input.keyboard.on('keydown-M', () => SaveManager.update((d) => { d.sound = !d.sound; }));
    this.input.keyboard.on('keydown-ESC', () => this.end(false, 'Missão abortada', true));
    this.input.on('pointerdown', (p) => { Sfx.init(); this.wp.add(p.x, p.y); Sfx.play('click'); }); // rato ou toque → waypoint

    // --- Arcade Physics: sobreposições ---
    const o = this.physics.add;
    o.overlap(this.drone, this.cargos, (d, c) => this.pickup(c));
    o.overlap(this.drone, this.pad, () => this.deliver());
    o.overlap(this.drone, this.winds, (d, w) => d.wind.add(w.force));
    o.overlap(this.drone, this.stations, () => { this.charging = true; });
    o.overlap(this.drone, this.obstacles, (d, ob) => this.hit(ob));

    this.scene.launch('HUDScene');
    this.events.once('shutdown', () => { Sfx.stopEngine(); this.scene.stop('HUDScene'); });
  }

  // Sorteia uma posição livre (distância mínima aos elementos já colocados)
  spot(x0, x1, y0, y1, dist = 100) {
    const R = Phaser.Math.RND;
    let x, y;
    for (let i = 0; i < 30; i++) {
      x = R.between(x0, x1); y = R.between(y0, y1);
      if (this.placed.every((p) => Phaser.Math.Distance.Between(x, y, p[0], p[1]) > dist)) break;
    }
    this.placed.push([x, y]); return { x, y };
  }
  pickup(c) {
    if (this.drone.carrying) return;
    c.destroy(); this.drone.carrying = true; Sfx.play('collect');
  }
  deliver() {
    if (!this.drone.carrying) return;
    this.drone.carrying = false; this.delivered++; Sfx.play('deliver');
    if (this.delivered >= this.cfg.cargos) this.end(true, 'Todas as cargas entregues!');
  }
  hit(ob) {
    const d = this.drone;
    if (this.time.now < d.invulUntil) return;
    d.invulUntil = this.time.now + 1200; d.battery = Math.max(0, d.battery - 8); this.collisions++;
    const v = new Phaser.Math.Vector2(d.x - ob.x, d.y - ob.y).normalize().scale(260);
    d.setVelocity(v.x, v.y); this.wp.clear(); Sfx.play('hit'); this.cameras.main.shake(150, 0.01);
    this.tweens.add({ targets: d, alpha: 0.3, yoyo: true, repeat: 5, duration: 100, onComplete: () => d.setAlpha(1) });
  }
  get score() { return this.delivered * 100 - this.collisions * 25; }

  update(time, delta) {
    if (this.over) return;
    const dt = delta / 1000, d = this.drone;
    this.timeLeft -= dt;
    d.fly(dt, this.keys, this.wp, this.drain, this.charging); this.charging = false;
    this.obstacles.forEach((ob) => ob.step(time));
    this.winds.forEach((w) => w.step(time));
    this.wp.draw(d);
    this.cargoIcon.setVisible(d.carrying).setPosition(d.x, d.y + 16);
    Sfx.setEngine(d.body.speed / d.maxSpeed);
    if (d.battery < 25 && time - this.lastLow > 1500) { this.lastLow = time; Sfx.play('low'); } // alerta de bateria crítica

    const objective = d.battery < 25 ? '⚠ BATERIA CRÍTICA – procura uma estação ⚡'
      : d.carrying ? 'Entrega a carga na plataforma verde' : `Recolhe uma carga (${this.delivered}/${this.cfg.cargos} entregues)`;
    this.events.emit('hud', { battery: d.battery, score: this.score, timeLeft: this.timeLeft, objective, x: d.x, y: d.y, autopilot: d.autopilot });

    if (d.battery <= 0) this.end(false, 'Bateria esgotada');
    else if (this.timeLeft <= 0) this.end(false, 'Tempo esgotado');
  }

  end(won, reason, abort = false) {
    if (this.over) return; this.over = true;
    const d = this.drone;
    const score = Math.max(0, this.score + (won ? Math.round(d.battery) * 2 + Math.round(this.timeLeft) * 3 : 0));
    if (abort) return this.scene.start('MenuScene');
    SaveManager.submit(this.level, score, won);
    Sfx.play(won ? 'win' : 'lose'); d.setVelocity(0).setAcceleration(0);
    this.time.delayedCall(700, () => this.scene.start('GameOverScene', {
      won, reason, score, level: this.level, delivered: this.delivered, total: this.cfg.cargos,
      collisions: this.collisions, battery: d.battery, timeLeft: this.timeLeft,
    }));
  }
}
