export class BlizzardSystem {
  constructor() { this.reset(); }

  reset() {
    this.state = "clear";
    this.timer = 0;
    this.warningDuration = 12;
    this.duration = 28;
    this.recoveryDuration = 18;
  }

  update(dt, weather) {
    this.timer += dt;
    if (this.state === "clear" && weather.severity >= 2 && this.timer > 34) {
      this.state = "warning";
      this.timer = 0;
    } else if (this.state === "warning") {
      if (this.timer >= this.warningDuration) {
        this.state = "active";
        this.timer = 0;
      }
    } else if (this.state === "active") {
      if (this.timer >= this.duration) {
        this.state = "recovery";
        this.timer = 0;
      }
    } else if (this.state === "recovery" && this.timer >= this.recoveryDuration) {
      this.state = "clear";
      this.timer = 0;
    }
  }

  get exposureMultiplier() {
    if (this.state === "active") return 1.9;
    if (this.state === "warning") return 1.15;
    if (this.state === "recovery") return 1.25;
    return 1;
  }

  get visibility() {
    if (this.state === "active") return 0.42;
    if (this.state === "warning") return 0.72;
    if (this.state === "recovery") return 0.82;
    return 1;
  }

  render(context) {
    if (this.state === "clear") return;
    context.save();
    context.textAlign = "center";
    context.fillStyle = "rgba(7,25,35,0.82)";
    context.fillRect(390, 136, 500, 64);
    const messages = {
      warning: "BLIZZARD WARNING - RETURN TO SHELTER",
      active: "BLIZZARD ACTIVE - FIND SHELTER",
      recovery: "BLIZZARD PASSING - CONDITIONS IMPROVING"
    };
    context.fillStyle = this.state === "active" ? "#f05d67" : "#ffd66b";
    context.font = "bold 20px Trebuchet MS";
    context.fillText(messages[this.state], 640, 174);
    context.restore();
  }
}
