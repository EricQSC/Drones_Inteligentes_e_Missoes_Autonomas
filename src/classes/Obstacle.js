
// Obstáculos dinâmicos: empilhador (horizontal), braço robótico (vertical) e drone intruso (horizontal + oscilação).
export default class Obstacle extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, kind, speed) {
    super(scene, x, y, { forklift: 'forklift', arm: 'arm', rogue: 'rogue' }[kind]);
    scene.add.existing(this); scene.physics.add.existing(this);
    this.kind = kind; this.speed = speed; this.origin = new Phaser.Math.Vector2(x, y);
    this.range = { forklift: 150, arm: 80, rogue: 220 }[kind];
    this.body.setAllowGravity(false).setImmovable(true);
    if (kind === 'rogue') this.play('rogue-fly');
    this.dir = Phaser.Math.RND.pick([-1, 1]);
  }
  step(time) {
    const vertical = this.kind === 'arm';
    const pos = vertical ? this.y - this.origin.y : this.x - this.origin.x;
    if (pos > this.range) this.dir = -1; else if (pos < -this.range) this.dir = 1;
    if (vertical) this.setVelocity(0, this.dir * this.speed);
    else this.setVelocity(this.dir * this.speed, this.kind === 'rogue' ? Math.cos(time / 400) * 75 : 0);
    if (!vertical) this.setFlipX(this.dir < 0);
  }
}
