export class WeatherSystem {
  constructor(config = {}) {
    this.windBase = config.windBase ?? 0.28;
    this.windRange = config.windRange ?? 0.62;
    this.wind = this.windBase;
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
    this.wind = this.windBase +
      Math.sin(this.time * 0.12) * this.windRange * 0.5 +
      Math.sin(this.time * 0.37) * 0.08;
  }

  render(context) {
    context.save();
    context.fillStyle = "rgba(7,25,35,0.72)";
    context.fillRect(26, 150, 230, 46);
    context.fillStyle = "#dcecf3";
    context.font = "bold 13px Trebuchet MS";
    context.fillText("WIND", 42, 173);
    context.fillStyle = "#79bfe0";
    context.fillRect(98, 162, 138 * Math.max(0, Math.min(1, this.wind)), 10);
    context.restore();
  }
}
