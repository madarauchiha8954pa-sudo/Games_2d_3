import { CONFIG } from "./config.js";

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = CONFIG.player.width;
    this.height = CONFIG.player.height;
    this.speed = CONFIG.player.speed;
    this.facing = "down";
    this.moving = false;
    this.animTime = 0;
  }

  getCollisionBox() {
    const insetX = CONFIG.player.collisionInsetX;
    const insetY = CONFIG.player.collisionInsetY;
    return {
      x: this.x - this.width / 2 + insetX,
      y: this.y - this.height / 2 + insetY,
      width: this.width - insetX * 2,
      height: this.height - insetY
    };
  }

  update(dt, input, bounds, obstacles = []) {
    let dx = 0;
    let dy = 0;
    if (input.isDown("KeyW", "ArrowUp")) dy -= 1;
    if (input.isDown("KeyS", "ArrowDown")) dy += 1;
    if (input.isDown("KeyA", "ArrowLeft")) dx -= 1;
    if (input.isDown("KeyD", "ArrowRight")) dx += 1;
    this.moving = dx !== 0 || dy !== 0;
    if (this.moving) {
      const length = Math.hypot(dx, dy);
      dx /= length;
      dy /= length;
      if (Math.abs(dx) > Math.abs(dy)) this.facing = dx < 0 ? "left" : "right";
      else this.facing = dy < 0 ? "up" : "down";
      this.animTime += dt * 8;
    }

    const oldX = this.x;
    this.x += dx * this.speed * dt;
    this.x = Math.max(this.width / 2, Math.min(bounds.width - this.width / 2, this.x));
    if (obstacles.some((obstacle) => obstacle.solid && this.overlaps(obstacle))) this.x = oldX;

    const oldY = this.y;
    this.y += dy * this.speed * dt;
    this.y = Math.max(this.height / 2 + 40, Math.min(bounds.height - 18, this.y));
    if (obstacles.some((obstacle) => obstacle.solid && this.overlaps(obstacle))) this.y = oldY;
  }

  overlaps(rect) {
    const a = this.getCollisionBox();
    return a.x < rect.x + rect.width && a.x + a.width > rect.x &&
      a.y < rect.y + rect.height && a.y + a.height > rect.y;
  }

  render(context) {
    context.save();
    context.translate(this.x, this.y);
    context.fillStyle = "rgba(31,58,67,0.28)";
    context.beginPath();
    context.ellipse(0, this.height / 2 - 3, 24, 7, 0, 0, Math.PI * 2);
    context.fill();

    const bob = this.moving ? Math.sin(this.animTime) * 2 : 0;
    context.translate(0, bob);
    context.fillStyle = "#263a46";
    context.fillRect(-16, -8, 32, 38);
    context.fillStyle = "#d79a55";
    context.beginPath();
    context.arc(0, -20, 13, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#8e3f32";
    context.beginPath();
    context.arc(0, -24, 14, Math.PI, Math.PI * 2);
    context.fill();
    context.fillStyle = "#27434f";
    const step = this.moving ? Math.sin(this.animTime) * 5 : 0;
    context.fillRect(-15, 27, 11, 13 + step);
    context.fillRect(4, 27, 11, 13 - step);
    context.fillStyle = "#f2c58d";
    context.beginPath();
    context.arc(0, -17, 9, 0, Math.PI * 2);
    context.fill();

    if (this.facing === "left" || this.facing === "right") {
      context.fillStyle = "#1d2e35";
      context.fillRect(this.facing === "left" ? -20 : 16, -5, 8, 30);
    }
    context.restore();
  }
}
