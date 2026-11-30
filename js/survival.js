import { CONFIG } from "./config.js";

export class SurvivalStatus {
  constructor() { this.reset(); }
  reset() {
    this.temperature = 36;
    this.health = 100;
    this.hunger = 12;
  }
  update(dt, inWarmth = false) {
    if (inWarmth) this.temperature = Math.min(CONFIG.survival.temperatureMaximum, this.temperature + 5.2 * dt);
    else this.temperature = Math.max(0, this.temperature - CONFIG.survival.temperatureDrop * dt);
    this.hunger = Math.min(100, this.hunger + CONFIG.survival.hungerGainPerSecond * dt);
    if (this.temperature < CONFIG.survival.temperatureDanger) {
      this.health = Math.max(0, this.health -
        CONFIG.survival.healthLossPerSecond * (CONFIG.survival.temperatureDanger - this.temperature) / 12 * dt);
    }
    if (this.hunger >= 100) {
      this.health = Math.max(0,
        this.health - CONFIG.survival.starvationHealthLossPerSecond * dt);
    }
  }
  eat() {
    if (this.hunger <= 0) return false;
    this.hunger = Math.max(0, this.hunger - CONFIG.survival.foodHungerRestore);
    return true;
  }
  heal() {
    this.health = Math.min(100, this.health + CONFIG.survival.medicineHealthRestore);
  }
  render(context) {
    const items = [
      ["TEMP", this.temperature, 38, "#79bfe0", this.temperature < 30 ? "#f05d67" : "#79bfe0"],
      ["HEALTH", this.health, 100, "#65bd87", "#65bd87"],
      ["HUNGER", this.hunger, 100, "#df9b55", "#df9b55"]
    ];
    context.save();
    context.fillStyle = "rgba(7,25,35,0.78)";
    context.fillRect(26, 22, 300, 112);
    context.font = "bold 15px Trebuchet MS";
    items.forEach((item, index) => {
      const y = 40 + index * 31;
      context.fillStyle = "#eaf4f6";
      context.fillText(item[0], 42, y);
      context.fillStyle = "rgba(255,255,255,0.12)";
      context.fillRect(116, y - 12, 190, 14);
      context.fillStyle = item[4];
      context.fillRect(116, y - 12, 190 * Math.max(0, item[1] / item[2]), 14);
      context.fillStyle = "#eaf4f6";
      context.textAlign = "right";
      context.fillText(Math.round(item[1]), 306, y);
      context.textAlign = "left";
    });
    context.restore();
  }
}
