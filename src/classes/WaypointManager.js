
// Gere a rota do piloto automático (fila de waypoints) e desenha-a.
export default class WaypointManager {
  constructor(scene, max = 8) {
    this.max = max; this.points = [];
    this.g = scene.add.graphics().setDepth(5);
  }
  add(x, y) { if (this.points.length < this.max) this.points.push(new Phaser.Math.Vector2(x, y)); }
  get current() { return this.points[0]; }
  get active() { return this.points.length > 0; }
  next() { this.points.shift(); }
  clear() { this.points.length = 0; }
  draw(drone) {
    this.g.clear();
    if (!this.active) return;
    this.g.lineStyle(2, 0x1565c0, 0.7).beginPath().moveTo(drone.x, drone.y);
    this.points.forEach((p) => this.g.lineTo(p.x, p.y));
    this.g.strokePath();
    this.points.forEach((p, i) => this.g.fillStyle(i === 0 ? 0xff7043 : 0x1565c0, 0.9).fillCircle(p.x, p.y, 7));
  }
}
