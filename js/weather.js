export class WeatherSystem {
  constructor(config = {}) {
    this.windBase = config.windBase ?? 0.28;
    this.windRange = config.windRange ?? 0.62;
    this.states = [
      { name: "CALM", duration: 24, snow: 0.18, wind: 0.18, severity: 0 },
      { name: "LIGHT SNOW", duration: 32, snow: 0.42, wind: 0.34, severity: 1 },
      { name: "HEAVY SNOW", duration: 38, snow: 0.72, wind: 0.58, severity: 2 },
      { name: "SEVERE WEATHER", duration: 22, snow: 0.92, wind: 0.78, severity: 3 }
    ];
    this.reset();
  }

  reset() {
    this.stateIndex = 0;
    this.current = { ...this.states[0] };
    this.target = { ...this.states[0] };
    this.timer = 0;
    this.transitionTimer = 0;
    this.transitionDuration = 6;
    this.wind = this.windBase;
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
    this.timer += dt;
    if (!this.transitionTimer && this.timer >= this.current.duration) {
      this.stateIndex = (this.stateIndex + 1) % this.states.length;
      this.target = { ...this.states[this.stateIndex] };
      this.transitionTimer = this.transitionDuration;
      this.timer = 0;
    }
    if (this.transitionTimer > 0) {
      this.transitionTimer = Math.max(0, this.transitionTimer - dt);
      const progress = 1 - this.transitionTimer / this.transitionDuration;
      for (const key of ["snow", "wind", "severity"]) {
        this.current[key] += (this.target[key] - this.current[key]) * Math.min(1, dt * 0.16);
      }
      if (progress >= 1) this.current.name = this.target.name;
    }
    this.wind = Math.max(0, Math.min(1,
      this.current.wind + Math.sin(this.time * 0.19) * this.windRange * 0.2));
  }

  render(context) {
    context.save();
    context.fillStyle = "rgba(7,25,35,0.72)";
    context.fillRect(26, 150, 230, 66);
    context.fillStyle = "#dcecf3";
    context.font = "bold 13px Trebuchet MS";
    context.fillText("WIND", 42, 173);
    context.fillStyle = "#79bfe0";
    context.fillRect(98, 162, 138 * Math.max(0, Math.min(1, this.wind)), 10);
    context.fillStyle = "#dcecf3";
    context.fillText("WEATHER", 42, 199);
    context.fillStyle = this.current.severity >= 3 ? "#f05d67" : "#79bfe0";
    context.fillText(this.current.name, 138, 199);
    context.restore();
  }
}
