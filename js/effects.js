export class EffectsSystem {
  constructor() {
    this.effects = [];
  }

  reset() { this.effects = []; }

  addCollection(x, y, color = "#ffd66b") {
    this.effects.push({ type: "collection", x, y, color, life: 0.7, maxLife: 0.7 });
  }

  addSmoke(x, y) {
    this.effects.push({ type: "smoke", x: x + (Math.random() - 0.5) * 12,
      y: y - 50, life: 1.4, maxLife: 1.4 });
  }

  update(dt) {
    for (const effect of this.effects) {
      effect.life -= dt;
      if (effect.type === "collection") effect.y -= 24 * dt;
      if (effect.type === "smoke") {
        effect.y -= 18 * dt;
        effect.x += Math.sin(effect.life * 5) * 8 * dt;
      }
    }
    this.effects = this.effects.filter((effect) => effect.life > 0);
  }

  render(context) {
    for (const effect of this.effects) {
      const alpha = Math.max(0, effect.life / effect.maxLife);
      context.save();
      context.globalAlpha = alpha;
      if (effect.type === "collection") {
        context.fillStyle = effect.color;
        context.beginPath();
        context.arc(effect.x, effect.y, 5 + alpha * 8, 0, Math.PI * 2);
        context.fill();
      } else {
        context.fillStyle = "#d6e1e4";
        context.beginPath();
        context.arc(effect.x, effect.y, 8 + (1 - alpha) * 12, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }
  }
}
