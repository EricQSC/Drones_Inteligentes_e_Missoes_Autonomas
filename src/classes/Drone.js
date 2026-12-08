
const ACC = 320; // aceleração máxima dos motores (px/s²)

// Drone do jogador: herda de Arcade.Sprite. Controlo manual + piloto automático por waypoints.
export default class Drone extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'drone', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true).setDrag(140, 140).setDepth(10);
    this.body.setSize(36, 20);
    this.play('fly');
    this.battery = 100;
    this.carrying = false;
    this.autopilot = false;
    this.thrust = 0;
    this.invulUntil = 0;
    this.wind = new Phaser.Math.Vector2(); // acumulado pelas sobreposições com WindZone
  }
  get maxSpeed() { return this.carrying ? 190 : 250; } // carga reduz a velocidade

  // Conceito técnico 2: navegação autónoma (arrive steering + compensação de vento)
  fly(dt, keys, wp, drain, charging) {
    this.setMaxVelocity(this.maxSpeed);
    const k = keys;
    let ax = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0);
    let ay = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0);
    if (ax || ay) { // retoma do controlo manual a qualquer momento
      wp.clear();
      const n = Math.hypot(ax, ay); ax = (ax / n) * ACC; ay = (ay / n) * ACC;
    } else if (wp.active) {
      const t = wp.current, dx = t.x - this.x, dy = t.y - this.y, dist = Math.hypot(dx, dy);
      if (dist < 16) wp.next();
      else {
        const sp = Math.min(this.maxSpeed, dist * 2.2); // abranda ao aproximar-se (arrive)
        const C = Phaser.Math.Clamp;
        ax = C((dx / dist * sp - this.body.velocity.x) * 4, -ACC, ACC) - this.wind.x; // compensa o vento
        ay = C((dy / dist * sp - this.body.velocity.y) * 4, -ACC, ACC) - this.wind.y;
      }
    }
    this.autopilot = wp.active;
    this.setAcceleration(ax + this.wind.x, ay + this.wind.y); // o vento atua sempre fisicamente
    this.thrust = Math.hypot(ax, ay) / ACC;

    // Conceito técnico 1: gestão de bateria (tempo + carga + esforço dos motores + vento)
    const use = 0.5 + (this.carrying ? 0.5 : 0) + this.thrust * 1.0 + this.wind.length() * 0.004;
    this.battery = Phaser.Math.Clamp(this.battery - use * drain * dt + (charging ? 20 * dt : 0), 0, 100);
    this.wind.set(0, 0);
    this.setAngle(Phaser.Math.Clamp(this.body.velocity.x * 0.06, -15, 15));
    this.anims.timeScale = 0.6 + this.thrust;
  }
}
