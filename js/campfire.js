import { CONFIG } from "./config.js";
import { distance } from "./collision.js";

export class Campfire {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = CONFIG.campfire.radius;
    this.fuel = CONFIG.campfire.startFuel;
    this.active = true;
    this.time = 0;
  }

  reset() {
    this.fuel = CONFIG.campfire.startFuel;
    this.active = true;
  }

  update(dt) {
    this.time += dt;
    if (this.active) {
      this.fuel = Math.max(0, this.fuel - CONFIG.campfire.fuelBurnRate * dt);
      if (this.fuel <= 0) this.active = false;
    }
  }

  addFuel(inventory) {
    if (!inventory.canTake("firewood", -1)) return false;
    if (!inventory.consume("firewood", 1)) return false;
    this.fuel = Math.min(CONFIG.campfire.maxFuel,
      this.fuel + CONFIG.campfire.fuelPerWood);
    this.active = true;
    return true;
  }

  contains(entity) {
    return distance(entity, this) <= this.radius;
  }

  render(context) {
    context.save();
    context.translate(this.x, this.y);
    if (this.active) {
      const glow = context.createRadialGradient(0, 0, 5, 0, 0, 155);
      glow.addColorStop(0, "rgba(255,180,74,0.48)");
      glow.addColorStop(1, "rgba(255,180,74,0)");
      context.fillStyle = glow;
      context.beginPath();
      context.arc(0, 0, 155, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = "#526168";
    for (let i = 0; i < 7; i++) {
      const angle = i * Math.PI * 2 / 7;
      context.beginPath();
      context.arc(Math.cos(angle) * 28, Math.sin(angle) * 15, 8, 0, Math.PI * 2);
      context.fill();
    }
    context.strokeStyle = "#5a3324";
    context.lineWidth = 8;
    context.beginPath();
    context.moveTo(-24, 12);
    context.lineTo(22, -8);
    context.moveTo(-22, -8);
    context.lineTo(24, 12);
    context.stroke();
    if (this.active) {
      const flicker = Math.sin(this.time * 9) * 5;
      context.fillStyle = "#ef6d35";
      context.beginPath();
      context.moveTo(-18, 5);
      context.quadraticCurveTo(-12, -42 - flicker, 0, -58);
      context.quadraticCurveTo(16, -35 + flicker, 18, 5);
      context.fill();
      context.fillStyle = "#ffd66b";
      context.beginPath();
      context.moveTo(-8, 4);
      context.quadraticCurveTo(-6, -24 + flicker, 3, -40);
      context.quadraticCurveTo(10, -20 - flicker, 8, 4);
      context.fill();
    } else {
      context.fillStyle = "#3c4a4e";
      context.beginPath();
      context.arc(0, 0, 19, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  renderFuelBar(context) {
    context.save();
    context.fillStyle = "rgba(7,25,35,0.78)";
    context.fillRect(this.x - 70, this.y + 42, 140, 24);
    context.fillStyle = "rgba(255,255,255,0.12)";
    context.fillRect(this.x - 62, this.y + 50, 124, 8);
    context.fillStyle = this.active ? "#ffb54a" : "#6d7e83";
    context.fillRect(this.x - 62, this.y + 50, 124 * this.fuel / CONFIG.campfire.maxFuel, 8);
    context.restore();
  }
}
