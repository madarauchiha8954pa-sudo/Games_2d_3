export function rectanglesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x &&
    a.y < b.y + b.height && a.y + a.height > b.y;
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export class CollisionSystem {
  constructor(debug = false) {
    this.debug = debug;
  }

  solidAt(entity, obstacles) {
    return obstacles.filter((obstacle) => obstacle.solid)
      .some((obstacle) => rectanglesOverlap(entity.getCollisionBox(), obstacle));
  }

  nearestInteractable(entity, objects, radius = 72) {
    let nearest = null;
    let nearestDistance = radius;
    for (const object of objects) {
      const dx = object.x - entity.x;
      const dy = object.y - entity.y;
      const current = Math.hypot(dx, dy);
      if (current < nearestDistance) {
        nearest = object;
        nearestDistance = current;
      }
    }
    return nearest;
  }

  renderDebug(context, entity, obstacles) {
    if (!this.debug) return;
    context.save();
    context.strokeStyle = "#ff4d8d";
    context.lineWidth = 2;
    const box = entity.getCollisionBox();
    context.strokeRect(box.x, box.y, box.width, box.height);
    context.strokeStyle = "#66d9ff";
    for (const obstacle of obstacles) {
      if (obstacle.solid) context.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    }
    context.restore();
  }
}
