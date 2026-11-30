import { distance } from "./collision.js";

export class ResourceManager {
  constructor(levelId = 1) {
    this.levelId = levelId;
    this.resources = [];
  }

  reset(spawnData) {
    this.resources = spawnData.map((item, index) => ({
      id: `${this.levelId}-${index}`,
      type: item.type,
      x: item.x,
      y: item.y,
      collected: false,
      pulse: Math.random() * Math.PI * 2,
      covered: item.covered ?? this.levelId === 2,
      discovered: !(item.covered ?? this.levelId === 2)
    }));
  }

  nearest(entity, radius = 58) {
    let nearest = null;
    let nearestDistance = radius;
    for (const resource of this.resources) {
      if (resource.collected) continue;
      const current = distance(entity, resource);
      if (current < nearestDistance) {
        if (resource.covered) {
          resource.covered = false;
          resource.discovered = true;
        }
        nearest = resource;
        nearestDistance = current;
      }
    }
    return nearest;
  }

  collect(resource, inventory) {
    if (!resource || resource.collected) return false;
    if (!inventory.add(resource.type, 1)) return false;
    resource.collected = true;
    return true;
  }

  update(dt) {
    for (const resource of this.resources) resource.pulse += dt * 3;
  }

  render(context) {
    for (const resource of this.resources) {
      if (resource.collected) continue;
      context.save();
      context.translate(resource.x, resource.y);
      if (resource.covered) {
        context.fillStyle = "rgba(235,246,248,0.82)";
        context.beginPath();
        context.ellipse(0, 8, 20, 10, 0, 0, Math.PI * 2);
        context.fill();
      }
      const pulse = 1 + Math.sin(resource.pulse) * 0.08;
      context.scale(pulse, pulse);
      context.fillStyle = "rgba(255,255,255,0.28)";
      context.beginPath();
      context.arc(0, 0, 19, 0, Math.PI * 2);
      context.fill();
      if (resource.type === "firewood") {
        context.strokeStyle = "#70452f";
        context.lineWidth = 7;
        context.beginPath();
        context.moveTo(-11, 7);
        context.lineTo(12, -7);
        context.moveTo(-12, -5);
        context.lineTo(10, 9);
        context.stroke();
      } else if (resource.type === "food") {
        context.fillStyle = "#5f7d49";
        context.beginPath();
        context.ellipse(0, 0, 13, 8, -0.5, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#dfe9b8";
        context.beginPath();
        context.arc(-4, -3, 3, 0, Math.PI * 2);
        context.fill();
      } else {
        context.fillStyle = "#eaf6f7";
        context.fillRect(-10, -10, 20, 20);
        context.fillStyle = "#d95a70";
        context.fillRect(-3, -8, 6, 16);
        context.fillRect(-8, -3, 16, 6);
      }
      context.restore();
    }
  }
}
