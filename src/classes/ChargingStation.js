
// Estação de recarga: o drone recarrega enquanto sobrepõe a estação.
export default class ChargingStation extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'station');
    scene.add.existing(this); scene.physics.add.existing(this, true);
    this.setDepth(2);
  }
}
