
// Zona de vento cruzado: força de intensidade variável no tempo que desvia o drone.
export default class WindZone extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, w, h, angleDeg, strength) {
    super(scene, x, y, 'wind');
    scene.add.existing(this);
    this.setDisplaySize(w, h).setAngle(0).setAlpha(0.35).setDepth(1);
    scene.physics.add.existing(this, true); // corpo estático
    this.dirVec = new Phaser.Math.Vector2().setToPolar(Phaser.Math.DegToRad(angleDeg), 1);
    this.base = strength;
    this.force = new Phaser.Math.Vector2();
    this.arrow = scene.add.text(x, y, ['→', '↓', '←', '↑'][Math.round(angleDeg / 90) % 4], { fontSize: '44px', color: '#1565c0' })
      .setOrigin(0.5).setAlpha(0.6).setDepth(2);
  }
  step(time) { // força variável (pulsa entre 40% e 100%)
    const k = 0.7 + 0.3 * Math.sin(time / 700 + this.x);
    this.force.copy(this.dirVec).scale(this.base * k);
    this.arrow.setScale(0.7 + 0.5 * k);
  }
}
