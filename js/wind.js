export class WindHazard {
  constructor() {
    this.direction = 1;
    this.intensity = 0.28;
    this.time = 0;
  }

  reset() {
    this.direction = 1;
    this.intensity = 0.28;
    this.time = 0;
  }

  update(dt, weather) {
    this.time += dt;
    this.intensity = weather ? weather.wind : 0.28;
    if (Math.sin(this.time * 0.09) < -0.86) this.direction = -1;
    if (Math.sin(this.time * 0.09) > 0.86) this.direction = 1;
  }

  getProtection(player, obstacles) {
    for (const obstacle of obstacles) {
      if (!obstacle.solid) continue;
      const centerX = obstacle.x + obstacle.width / 2;
      const centerY = obstacle.y + obstacle.height / 2;
      const dx = player.x - centerX;
      const dy = player.y - centerY;
      const horizontalBehind = this.direction > 0 ? dx < 0 : dx > 0;
      const distance = Math.hypot(dx, dy);
      if (horizontalBehind && distance < 150) {
        return Math.max(0.55, 1 - distance / 150);
      }
    }
    return 0;
  }

  exposureTemperatureLoss(player, obstacles) {
    const protection = this.getProtection(player, obstacles);
    return this.intensity * (1 - protection) * 0.72;
  }

  render(context) {
    context.save();
    context.fillStyle = "rgba(7,25,35,0.72)";
    context.fillRect(26, 220, 230, 54);
    context.fillStyle = "#dcecf3";
    context.font = "bold 13px Trebuchet MS";
    context.fillText("WIND DANGER", 42, 244);
    const arrow = this.direction > 0 ? ">>> EAST" : "<<< WEST";
    context.fillStyle = this.intensity > 0.65 ? "#f05d67" : "#79bfe0";
    context.fillText(arrow, 42, 264);
    context.restore();
  }
}
