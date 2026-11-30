import { CONFIG } from "./config.js";

export function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export class World {
  constructor(levelId = 1) {
    this.levelId = levelId;
    this.width = CONFIG.canvas.width;
    this.height = CONFIG.canvas.height;
    this.time = 0;
    this.snow = [];
    const random = seededRandom(levelId * 919);
    for (let i = 0; i < 100; i++) {
      this.snow.push({
        x: random() * this.width,
        y: random() * this.height,
        speed: 18 + random() * 28,
        drift: 4 + random() * 12,
        radius: 1 + random() * 2
      });
    }
  }

  update(dt) {
    this.time += dt;
    for (const flake of this.snow) {
      flake.y += flake.speed * dt;
      flake.x += Math.sin(this.time + flake.y * 0.01) * flake.drift * dt;
      if (flake.y > this.height + 5) {
        flake.y = -5;
        flake.x = (flake.x + 80 + Math.random() * 400) % this.width;
      }
    }
  }

  render(context) {
    const gradient = context.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, "#b8d1d8");
    gradient.addColorStop(0.65, "#eaf3f4");
    gradient.addColorStop(1, "#c9dde2");
    context.fillStyle = gradient;
    context.fillRect(0, 0, this.width, this.height);

    context.fillStyle = "rgba(255,255,255,0.18)";
    context.beginPath();
    context.moveTo(0, 430);
    context.bezierCurveTo(300, 380, 620, 520, 1280, 410);
    context.lineTo(1280, 720);
    context.lineTo(0, 720);
    context.fill();

    this.renderCamp(context);
    for (const flake of this.snow) {
      context.fillStyle = "rgba(255,255,255,0.82)";
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  renderCamp(context) {
    context.save();
    context.fillStyle = "#4e6972";
    context.fillRect(920, 182, 190, 180);
    context.fillStyle = "#6f8d95";
    context.beginPath();
    context.moveTo(895, 190);
    context.lineTo(1015, 100);
    context.lineTo(1135, 190);
    context.closePath();
    context.fill();
    context.fillStyle = "#2d434a";
    context.fillRect(995, 255, 50, 107);
    context.fillStyle = "rgba(255,255,255,0.45)";
    context.fillRect(932, 215, 42, 35);
    context.restore();
  }
}
