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
    this.obstacles = levelId === 2 ? [
      { x: 120, y: 300, width: 70, height: 130, solid: true, kind: "tree" },
      { x: 410, y: 230, width: 58, height: 118, solid: true, kind: "tree" },
      { x: 610, y: 460, width: 100, height: 55, solid: true, kind: "rock" },
      { x: 920, y: 260, width: 70, height: 130, solid: true, kind: "tree" },
      { x: 1040, y: 520, width: 90, height: 48, solid: true, kind: "ice" },
      { x: 100, y: 580, width: 180, height: 110, solid: true, kind: "shelter" },
      { x: 1010, y: 150, width: 170, height: 125, solid: true, kind: "shelter" }
    ] : [
      { x: 150, y: 330, width: 60, height: 110, solid: true, kind: "tree" },
      { x: 710, y: 300, width: 58, height: 118, solid: true, kind: "tree" },
      { x: 860, y: 500, width: 100, height: 55, solid: true, kind: "rock" },
      { x: 480, y: 210, width: 90, height: 48, solid: true, kind: "ice" },
      { x: 895, y: 100, width: 240, height: 260, solid: true, kind: "house" },
      { x: 612, y: 470, width: 56, height: 48, solid: true, kind: "fire" }
    ];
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
    for (const obstacle of this.obstacles) {
      if (obstacle.kind === "shelter") continue;
      context.save();
      if (obstacle.kind === "tree") {
        context.fillStyle = "#4b3328";
        context.fillRect(obstacle.x + 24, obstacle.y + 48, 12, obstacle.height - 48);
        for (let i = 0; i < 3; i++) {
          context.fillStyle = i % 2 ? "#668b85" : "#7fa49b";
          context.beginPath();
          context.moveTo(obstacle.x + obstacle.width / 2, obstacle.y + i * 28);
          context.lineTo(obstacle.x - 12, obstacle.y + 70 + i * 25);
          context.lineTo(obstacle.x + obstacle.width + 12, obstacle.y + 70 + i * 25);
          context.closePath();
          context.fill();
        }
      } else if (obstacle.kind === "rock") {
        context.fillStyle = "#7f969b";
        context.beginPath();
        context.moveTo(obstacle.x, obstacle.y + obstacle.height);
        context.lineTo(obstacle.x + 15, obstacle.y + 8);
        context.lineTo(obstacle.x + 70, obstacle.y);
        context.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height);
        context.closePath();
        context.fill();
      } else {
        if (obstacle.kind === "house") {
          context.fillStyle = "#5e7d88";
          context.fillRect(obstacle.x, obstacle.y + 55, obstacle.width, obstacle.height - 55);
          context.fillStyle = "#7d9aa3";
          context.beginPath();
          context.moveTo(obstacle.x - 20, obstacle.y + 65);
          context.lineTo(obstacle.x + obstacle.width / 2, obstacle.y);
          context.lineTo(obstacle.x + obstacle.width + 20, obstacle.y + 65);
          context.closePath();
          context.fill();
          context.fillStyle = "#263b43";
          context.fillRect(obstacle.x + obstacle.width / 2 - 25, obstacle.y + 150, 50, obstacle.height - 150);
        } else {
        context.fillStyle = "#bfe4ec";
        context.beginPath();
        context.moveTo(obstacle.x, obstacle.y + obstacle.height);
        context.lineTo(obstacle.x + 25, obstacle.y);
        context.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height);
        context.closePath();
        context.fill();
        }
      }
      context.restore();
    }
    for (const flake of this.snow) {
      context.fillStyle = "rgba(255,255,255,0.82)";
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  renderCamp(context) {
    context.save();
    context.restore();
  }
}
