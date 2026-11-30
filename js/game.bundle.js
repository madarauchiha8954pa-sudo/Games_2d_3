(() => {
  // js/state.js
  var StateManager = class {
    constructor(initialState = "loading") {
      this.state = initialState;
      this.previousState = null;
    }
    set(nextState) {
      if (nextState !== this.state) {
        this.previousState = this.state;
        this.state = nextState;
      }
    }
    is(state2) {
      return this.state === state2;
    }
    resumePrevious() {
      if (this.previousState) this.set(this.previousState);
    }
  };

  // js/engine.js
  var GameEngine = class {
    constructor(canvas2, context2, stateManager) {
      this.canvas = canvas2;
      this.context = context2;
      this.state = stateManager;
      this.lastTime = 0;
      this.accumulator = 0;
      this.update = () => {
      };
      this.render = () => {
      };
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const scale = rect.width / this.canvas.width;
      this.canvas.style.imageRendering = scale >= 1 ? "auto" : "pixelated";
    }
    start() {
      window.addEventListener("resize", () => this.resize());
      this.resize();
      requestAnimationFrame((time) => this.frame(time));
    }
    frame(time) {
      const dt = Math.min((time - this.lastTime) / 1e3 || 0, 0.05);
      this.lastTime = time;
      if (!this.state.is("paused") && !this.state.is("menu")) this.update(dt);
      this.render();
      requestAnimationFrame((nextTime) => this.frame(nextTime));
    }
  };

  // js/config.js
  var CONFIG = Object.freeze({
    canvas: { width: 1280, height: 720 },
    player: {
      width: 38,
      height: 58,
      speed: 190,
      collisionInsetX: 8,
      collisionInsetY: 12
    },
    survival: {
      temperatureDrop: 0.38,
      temperatureDanger: 30,
      temperatureMinimum: 18,
      temperatureMaximum: 38,
      healthLossPerSecond: 3.2,
      starvationHealthLossPerSecond: 12,
      hungerGainPerSecond: 0.8,
      foodHungerRestore: 28,
      medicineHealthRestore: 35
    },
    campfire: {
      radius: 180,
      startFuel: 28,
      fuelBurnRate: 0.42,
      fuelPerWood: 18,
      maxFuel: 100
    },
    resources: {
      inventoryLimit: 99
    }
  });

  // js/world.js
  function seededRandom(seed) {
    let value = seed >>> 0;
    return () => {
      value = value * 1664525 + 1013904223 >>> 0;
      return value / 4294967296;
    };
  }
  var World = class {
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
    render(context2) {
      const gradient = context2.createLinearGradient(0, 0, 0, this.height);
      gradient.addColorStop(0, "#b8d1d8");
      gradient.addColorStop(0.65, "#eaf3f4");
      gradient.addColorStop(1, "#c9dde2");
      context2.fillStyle = gradient;
      context2.fillRect(0, 0, this.width, this.height);
      context2.fillStyle = "rgba(255,255,255,0.18)";
      context2.beginPath();
      context2.moveTo(0, 430);
      context2.bezierCurveTo(300, 380, 620, 520, 1280, 410);
      context2.lineTo(1280, 720);
      context2.lineTo(0, 720);
      context2.fill();
      this.renderCamp(context2);
      for (const obstacle of this.obstacles) {
        if (obstacle.kind === "shelter") continue;
        context2.save();
        if (obstacle.kind === "tree") {
          context2.fillStyle = "#4b3328";
          context2.fillRect(obstacle.x + 24, obstacle.y + 48, 12, obstacle.height - 48);
          for (let i = 0; i < 3; i++) {
            context2.fillStyle = i % 2 ? "#668b85" : "#7fa49b";
            context2.beginPath();
            context2.moveTo(obstacle.x + obstacle.width / 2, obstacle.y + i * 28);
            context2.lineTo(obstacle.x - 12, obstacle.y + 70 + i * 25);
            context2.lineTo(obstacle.x + obstacle.width + 12, obstacle.y + 70 + i * 25);
            context2.closePath();
            context2.fill();
          }
        } else if (obstacle.kind === "rock") {
          context2.fillStyle = "#7f969b";
          context2.beginPath();
          context2.moveTo(obstacle.x, obstacle.y + obstacle.height);
          context2.lineTo(obstacle.x + 15, obstacle.y + 8);
          context2.lineTo(obstacle.x + 70, obstacle.y);
          context2.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height);
          context2.closePath();
          context2.fill();
        } else {
          if (obstacle.kind === "house") {
            context2.fillStyle = "#5e7d88";
            context2.fillRect(obstacle.x, obstacle.y + 55, obstacle.width, obstacle.height - 55);
            context2.fillStyle = "#7d9aa3";
            context2.beginPath();
            context2.moveTo(obstacle.x - 20, obstacle.y + 65);
            context2.lineTo(obstacle.x + obstacle.width / 2, obstacle.y);
            context2.lineTo(obstacle.x + obstacle.width + 20, obstacle.y + 65);
            context2.closePath();
            context2.fill();
            context2.fillStyle = "#263b43";
            context2.fillRect(obstacle.x + obstacle.width / 2 - 25, obstacle.y + 150, 50, obstacle.height - 150);
          } else {
            context2.fillStyle = "#bfe4ec";
            context2.beginPath();
            context2.moveTo(obstacle.x, obstacle.y + obstacle.height);
            context2.lineTo(obstacle.x + 25, obstacle.y);
            context2.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height);
            context2.closePath();
            context2.fill();
          }
        }
        context2.restore();
      }
      for (const flake of this.snow) {
        context2.fillStyle = "rgba(255,255,255,0.82)";
        context2.beginPath();
        context2.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context2.fill();
      }
    }
    renderCamp(context2) {
      context2.save();
      context2.restore();
    }
  };

  // js/input.js
  var InputManager = class {
    constructor() {
      this.keys = /* @__PURE__ */ new Set();
      this.pressed = /* @__PURE__ */ new Set();
      window.addEventListener("keydown", (event) => {
        if (!this.keys.has(event.code)) this.pressed.add(event.code);
        this.keys.add(event.code);
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
          event.preventDefault();
        }
      });
      window.addEventListener("keyup", (event) => this.keys.delete(event.code));
    }
    isDown(...codes) {
      return codes.some((code) => this.keys.has(code));
    }
    consume(...codes) {
      const found = codes.some((code) => this.pressed.has(code));
      codes.forEach((code) => this.pressed.delete(code));
      return found;
    }
    endFrame() {
      this.pressed.clear();
    }
  };

  // js/player.js
  var Player = class {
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
    update(dt, input2, bounds, obstacles = []) {
      let dx = 0;
      let dy = 0;
      if (input2.isDown("KeyW", "ArrowUp")) dy -= 1;
      if (input2.isDown("KeyS", "ArrowDown")) dy += 1;
      if (input2.isDown("KeyA", "ArrowLeft")) dx -= 1;
      if (input2.isDown("KeyD", "ArrowRight")) dx += 1;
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
      return a.x < rect.x + rect.width && a.x + a.width > rect.x && a.y < rect.y + rect.height && a.y + a.height > rect.y;
    }
    render(context2) {
      context2.save();
      context2.translate(this.x, this.y);
      context2.fillStyle = "rgba(31,58,67,0.28)";
      context2.beginPath();
      context2.ellipse(0, this.height / 2 - 3, 24, 7, 0, 0, Math.PI * 2);
      context2.fill();
      const bob = this.moving ? Math.sin(this.animTime) * 2 : 0;
      context2.translate(0, bob);
      context2.fillStyle = "#263a46";
      context2.fillRect(-16, -8, 32, 38);
      context2.fillStyle = "#d79a55";
      context2.beginPath();
      context2.arc(0, -20, 13, 0, Math.PI * 2);
      context2.fill();
      context2.fillStyle = "#8e3f32";
      context2.beginPath();
      context2.arc(0, -24, 14, Math.PI, Math.PI * 2);
      context2.fill();
      context2.fillStyle = "#27434f";
      const step = this.moving ? Math.sin(this.animTime) * 5 : 0;
      context2.fillRect(-15, 27, 11, 13 + step);
      context2.fillRect(4, 27, 11, 13 - step);
      context2.fillStyle = "#f2c58d";
      context2.beginPath();
      context2.arc(0, -17, 9, 0, Math.PI * 2);
      context2.fill();
      if (this.facing === "left" || this.facing === "right") {
        context2.fillStyle = "#1d2e35";
        context2.fillRect(this.facing === "left" ? -20 : 16, -5, 8, 30);
      }
      context2.restore();
    }
  };

  // js/collision.js
  function rectanglesOverlap(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }
  function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  var CollisionSystem = class {
    constructor(debug = false) {
      this.debug = debug;
    }
    solidAt(entity, obstacles) {
      return obstacles.filter((obstacle) => obstacle.solid).some((obstacle) => rectanglesOverlap(entity.getCollisionBox(), obstacle));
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
    renderDebug(context2, entity, obstacles) {
      if (!this.debug) return;
      context2.save();
      context2.strokeStyle = "#ff4d8d";
      context2.lineWidth = 2;
      const box = entity.getCollisionBox();
      context2.strokeRect(box.x, box.y, box.width, box.height);
      context2.strokeStyle = "#66d9ff";
      for (const obstacle of obstacles) {
        if (obstacle.solid) context2.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
      }
      context2.restore();
    }
  };

  // js/survival.js
  var SurvivalStatus = class {
    constructor() {
      this.reset();
    }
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
        this.health = Math.max(0, this.health - CONFIG.survival.healthLossPerSecond * (CONFIG.survival.temperatureDanger - this.temperature) / 12 * dt);
      }
      if (this.hunger >= 100) {
        this.health = Math.max(
          0,
          this.health - CONFIG.survival.starvationHealthLossPerSecond * dt
        );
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
    render(context2) {
      const items = [
        ["TEMP", this.temperature, 38, "#79bfe0", this.temperature < 30 ? "#f05d67" : "#79bfe0"],
        ["HEALTH", this.health, 100, "#65bd87", "#65bd87"],
        ["HUNGER", this.hunger, 100, "#df9b55", "#df9b55"]
      ];
      context2.save();
      context2.fillStyle = "rgba(7,25,35,0.78)";
      context2.fillRect(26, 22, 300, 112);
      context2.font = "bold 15px Trebuchet MS";
      items.forEach((item, index) => {
        const y = 40 + index * 31;
        context2.fillStyle = "#eaf4f6";
        context2.fillText(item[0], 42, y);
        context2.fillStyle = "rgba(255,255,255,0.12)";
        context2.fillRect(116, y - 12, 190, 14);
        context2.fillStyle = item[4];
        context2.fillRect(116, y - 12, 190 * Math.max(0, item[1] / item[2]), 14);
        context2.fillStyle = "#eaf4f6";
        context2.textAlign = "right";
        context2.fillText(Math.round(item[1]), 306, y);
        context2.textAlign = "left";
      });
      context2.restore();
    }
  };

  // js/campfire.js
  var Campfire = class {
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
    addFuel(inventory2) {
      if (!inventory2.canTake("firewood", -1)) return false;
      if (!inventory2.consume("firewood", 1)) return false;
      this.fuel = Math.min(
        CONFIG.campfire.maxFuel,
        this.fuel + CONFIG.campfire.fuelPerWood
      );
      this.active = true;
      return true;
    }
    contains(entity) {
      return distance(entity, this) <= this.radius;
    }
    render(context2) {
      context2.save();
      context2.translate(this.x, this.y);
      if (this.active) {
        const glow = context2.createRadialGradient(0, 0, 5, 0, 0, 155);
        glow.addColorStop(0, "rgba(255,180,74,0.48)");
        glow.addColorStop(1, "rgba(255,180,74,0)");
        context2.fillStyle = glow;
        context2.beginPath();
        context2.arc(0, 0, 155, 0, Math.PI * 2);
        context2.fill();
      }
      context2.fillStyle = "#526168";
      for (let i = 0; i < 7; i++) {
        const angle = i * Math.PI * 2 / 7;
        context2.beginPath();
        context2.arc(Math.cos(angle) * 28, Math.sin(angle) * 15, 8, 0, Math.PI * 2);
        context2.fill();
      }
      context2.strokeStyle = "#5a3324";
      context2.lineWidth = 8;
      context2.beginPath();
      context2.moveTo(-24, 12);
      context2.lineTo(22, -8);
      context2.moveTo(-22, -8);
      context2.lineTo(24, 12);
      context2.stroke();
      if (this.active) {
        const flicker = Math.sin(this.time * 9) * 5;
        context2.fillStyle = "#ef6d35";
        context2.beginPath();
        context2.moveTo(-18, 5);
        context2.quadraticCurveTo(-12, -42 - flicker, 0, -58);
        context2.quadraticCurveTo(16, -35 + flicker, 18, 5);
        context2.fill();
        context2.fillStyle = "#ffd66b";
        context2.beginPath();
        context2.moveTo(-8, 4);
        context2.quadraticCurveTo(-6, -24 + flicker, 3, -40);
        context2.quadraticCurveTo(10, -20 - flicker, 8, 4);
        context2.fill();
      } else {
        context2.fillStyle = "#3c4a4e";
        context2.beginPath();
        context2.arc(0, 0, 19, 0, Math.PI * 2);
        context2.fill();
      }
      context2.restore();
    }
    renderFuelBar(context2) {
      context2.save();
      context2.fillStyle = "rgba(7,25,35,0.78)";
      context2.fillRect(this.x - 70, this.y + 42, 140, 24);
      context2.fillStyle = "rgba(255,255,255,0.12)";
      context2.fillRect(this.x - 62, this.y + 50, 124, 8);
      context2.fillStyle = this.active ? "#ffb54a" : "#6d7e83";
      context2.fillRect(this.x - 62, this.y + 50, 124 * this.fuel / CONFIG.campfire.maxFuel, 8);
      context2.restore();
    }
  };

  // js/inventory.js
  var Inventory = class {
    constructor() {
      this.items = { firewood: 0, food: 0, medicine: 0 };
      this.collected = { firewood: 0, food: 0, medicine: 0 };
    }
    reset() {
      this.items = { firewood: 0, food: 0, medicine: 0 };
      this.collected = { firewood: 0, food: 0, medicine: 0 };
    }
    add(type, amount = 1) {
      if (!(type in this.items)) return false;
      if (this.items[type] >= CONFIG.resources.inventoryLimit) return false;
      this.items[type] = Math.min(CONFIG.resources.inventoryLimit, this.items[type] + amount);
      this.collected[type] = (this.collected[type] || 0) + amount;
      return true;
    }
    consume(type, amount = 1) {
      if (!(type in this.items) || this.items[type] < amount) return false;
      this.items[type] -= amount;
      return true;
    }
    canTake(type, amount) {
      return type in this.items && (amount < 0 || this.items[type] >= amount);
    }
    render(context2) {
      context2.save();
      context2.fillStyle = "rgba(7,25,35,0.82)";
      context2.fillRect(1042, 22, 212, 112);
      context2.font = "bold 14px Trebuchet MS";
      context2.fillStyle = "#eaf4f6";
      context2.fillText("INVENTORY", 1060, 46);
      const labels = [
        ["FIREWOOD", "firewood", "#e4b278"],
        ["FOOD", "food", "#7eb57a"],
        ["MEDICINE", "medicine", "#d66d80"]
      ];
      labels.forEach((label, index) => {
        const y = 68 + index * 23;
        context2.fillStyle = label[2];
        context2.fillRect(1060, y - 10, 10, 10);
        context2.fillStyle = "#eaf4f6";
        context2.fillText(label[0], 1080, y);
        context2.textAlign = "right";
        context2.fillText(String(this.items[label[1]]), 1236, y);
        context2.textAlign = "left";
      });
      context2.restore();
    }
  };

  // js/resources.js
  var ResourceManager = class {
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
    collect(resource, inventory2) {
      if (!resource || resource.collected) return false;
      if (!inventory2.add(resource.type, 1)) return false;
      resource.collected = true;
      return true;
    }
    update(dt) {
      for (const resource of this.resources) resource.pulse += dt * 3;
    }
    render(context2) {
      for (const resource of this.resources) {
        if (resource.collected) continue;
        context2.save();
        context2.translate(resource.x, resource.y);
        if (resource.covered) {
          context2.fillStyle = "rgba(235,246,248,0.82)";
          context2.beginPath();
          context2.ellipse(0, 8, 20, 10, 0, 0, Math.PI * 2);
          context2.fill();
        }
        const pulse = 1 + Math.sin(resource.pulse) * 0.08;
        context2.scale(pulse, pulse);
        context2.fillStyle = "rgba(255,255,255,0.28)";
        context2.beginPath();
        context2.arc(0, 0, 19, 0, Math.PI * 2);
        context2.fill();
        if (resource.type === "firewood") {
          context2.strokeStyle = "#70452f";
          context2.lineWidth = 7;
          context2.beginPath();
          context2.moveTo(-11, 7);
          context2.lineTo(12, -7);
          context2.moveTo(-12, -5);
          context2.lineTo(10, 9);
          context2.stroke();
        } else if (resource.type === "food") {
          context2.fillStyle = "#5f7d49";
          context2.beginPath();
          context2.ellipse(0, 0, 13, 8, -0.5, 0, Math.PI * 2);
          context2.fill();
          context2.fillStyle = "#dfe9b8";
          context2.beginPath();
          context2.arc(-4, -3, 3, 0, Math.PI * 2);
          context2.fill();
        } else {
          context2.fillStyle = "#eaf6f7";
          context2.fillRect(-10, -10, 20, 20);
          context2.fillStyle = "#d95a70";
          context2.fillRect(-3, -8, 6, 16);
          context2.fillRect(-8, -3, 16, 6);
        }
        context2.restore();
      }
    }
  };

  // js/levels.js
  var LEVELS = {
    1: {
      name: "ICE CAMP",
      subtitle: "Survive the abandoned camp",
      player: { x: 330, y: 520 },
      firewoodRequired: 3,
      foodRequired: 2,
      medicineRequired: 1,
      resources: [
        { type: "firewood", x: 220, y: 520 },
        { type: "firewood", x: 470, y: 350 },
        { type: "firewood", x: 760, y: 590 },
        { type: "firewood", x: 1160, y: 300 },
        { type: "food", x: 980, y: 570 },
        { type: "food", x: 1080, y: 400 },
        { type: "medicine", x: 820, y: 210 }
      ]
    },
    2: {
      name: "FROZEN WILDERNESS",
      subtitle: "Endure the wind beyond camp",
      player: { x: 150, y: 520 },
      firewoodRequired: 4,
      foodRequired: 3,
      medicineRequired: 1,
      destination: { x: 1180, y: 540, radius: 62 },
      resources: [
        { type: "firewood", x: 220, y: 230, covered: true },
        { type: "firewood", x: 420, y: 630, covered: true },
        { type: "firewood", x: 760, y: 180, covered: true },
        { type: "firewood", x: 1120, y: 620, covered: true },
        { type: "food", x: 530, y: 300, covered: true },
        { type: "food", x: 1020, y: 390, covered: true },
        { type: "food", x: 1180, y: 160, covered: true },
        { type: "medicine", x: 850, y: 610, covered: true }
      ],
      weather: { windBase: 0.28, windRange: 0.62, blizzardReady: true }
    }
  };

  // js/tutorial.js
  var Tutorial = class {
    constructor(level) {
      this.level = level;
      this.step = 0;
      this.steps = [
        "Use WASD or arrow keys to move around the camp.",
        "Watch your body temperature below. Stay near the fire.",
        "Locate and collect firewood with E.",
        "Stand near the campfire and press E to add firewood.",
        "Collect food and medicine. Press E near either resource.",
        "Keep safe temperature and gather the required supplies."
      ];
    }
    reset() {
      this.step = 0;
    }
    update(context2) {
      context2.save();
      context2.fillStyle = "rgba(7,25,35,0.92)";
      context2.fillRect(340, 646, 600, 58);
      context2.strokeStyle = "rgba(121,191,224,0.55)";
      context2.strokeRect(340, 646, 600, 58);
      context2.fillStyle = "#bce3ef";
      context2.font = "bold 13px Trebuchet MS";
      context2.textAlign = "center";
      context2.fillText(`GUIDANCE ${this.step + 1}/${this.steps.length}`, 640, 667);
      context2.fillStyle = "#ffffff";
      context2.font = "15px Trebuchet MS";
      context2.fillText(this.steps[this.step], 640, 691);
      context2.restore();
    }
    advance(action) {
      const expected = [
        "move",
        "temperature",
        "wood",
        "fire",
        "consumables",
        "complete"
      ];
      if (expected[this.step] === action && this.step < this.steps.length - 1) this.step++;
    }
    complete() {
      return this.step === this.steps.length - 1;
    }
  };

  // js/ui.js
  var GameUI = class {
    constructor(canvas2, state2, input2) {
      this.canvas = canvas2;
      this.state = state2;
      this.input = input2;
    }
    renderMainMenu(context2, unlockedLevel2) {
      context2.fillStyle = "rgba(5,20,28,0.92)";
      context2.fillRect(0, 0, this.canvas.width, this.canvas.height);
      context2.textAlign = "center";
      context2.fillStyle = "#e8f4f6";
      context2.font = "bold 64px Trebuchet MS";
      context2.fillText("FROSTBOUND", 640, 210);
      context2.fillStyle = "#79bfe0";
      context2.font = "bold 24px Trebuchet MS";
      context2.fillText("ICE CAMP", 640, 260);
      this.drawButton(context2, 640, 330, "START GAME", true);
      this.drawButton(context2, 640, 400, "LEVEL 1", true);
      this.drawButton(context2, 640, 470, unlockedLevel2 ? "LEVEL 2" : "LEVEL 2 - LOCKED", unlockedLevel2);
      context2.textAlign = "left";
    }
    drawButton(context2, x, y, text, enabled) {
      context2.fillStyle = enabled ? "rgba(105,180,208,0.22)" : "rgba(100,100,100,0.12)";
      context2.fillRect(x - 150, y - 34, 300, 58);
      context2.strokeStyle = enabled ? "#79bfe0" : "#5f7077";
      context2.lineWidth = 2;
      context2.strokeRect(x - 150, y - 34, 300, 58);
      context2.fillStyle = enabled ? "#eff8fa" : "#829096";
      context2.font = "bold 18px Trebuchet MS";
      context2.textAlign = "center";
      context2.fillText(text, x, y + 3);
    }
    renderGameplayHUD(context2, level, inventory2, survival2, campfire2, weather2 = null, blizzard2 = null) {
      context2.save();
      context2.fillStyle = "rgba(7,25,35,0.82)";
      context2.fillRect(350, 22, 580, 74);
      context2.textAlign = "center";
      context2.fillStyle = "#dcecf3";
      context2.font = "bold 14px Trebuchet MS";
      context2.fillText(level.name, 640, 43);
      context2.font = "12px Trebuchet MS";
      context2.fillStyle = "#f0f7f8";
      context2.fillText(
        `Wood ${inventory2.items.firewood}/${level.firewoodRequired}   Food ${inventory2.items.food}/${level.foodRequired}   Medicine ${inventory2.items.medicine}/${level.medicineRequired}`,
        640,
        65
      );
      context2.fillStyle = campfire2.active ? "#ffd66b" : "#96a5aa";
      context2.fillText(
        `${campfire2.active ? "CAMPFIRE ACTIVE" : "CAMPFIRE OUT"}  Fuel ${Math.round(campfire2.fuel)}%`,
        640,
        84
      );
      context2.fillStyle = "#dcecf3";
      context2.font = "bold 11px Trebuchet MS";
      context2.textAlign = "right";
      context2.fillText("Q: MUTE", 920, 112);
      context2.textAlign = "left";
      context2.textAlign = "left";
      if (weather2) {
        context2.fillStyle = "#dcecf3";
        context2.font = "bold 12px Trebuchet MS";
        context2.fillText(`Weather: ${weather2.current.name}`, 350, 112);
      }
      if (blizzard2 && blizzard2.state !== "clear") {
        context2.fillStyle = blizzard2.state === "active" ? "#f05d67" : "#ffd66b";
        context2.fillText(`Blizzard: ${blizzard2.state.toUpperCase()}, ESC: Pause`, 350, 128);
      }
      context2.restore();
    }
    renderFailure(context2, reason) {
      context2.fillStyle = "rgba(25,8,10,0.88)";
      context2.fillRect(0, 0, this.canvas.width, this.canvas.height);
      context2.textAlign = "center";
      context2.fillStyle = "#f05d67";
      context2.font = "bold 58px Trebuchet MS";
      context2.fillText("SURVIVAL FAILED", 640, 230);
      context2.fillStyle = "#eaf4f6";
      context2.font = "22px Trebuchet MS";
      context2.fillText(reason, 640, 285);
      this.drawButton(context2, 640, 360, "RESTART LEVEL", true);
      this.drawButton(context2, 640, 430, "MAIN MENU", true);
    }
    renderPause(context2) {
      context2.fillStyle = "rgba(3,14,20,0.72)";
      context2.fillRect(0, 0, this.canvas.width, this.canvas.height);
      context2.textAlign = "center";
      context2.fillStyle = "#eaf4f6";
      context2.font = "bold 48px Trebuchet MS";
      context2.fillText("PAUSED", 640, 230);
      this.drawButton(context2, 640, 320, "RESUME - ESC", true);
      this.drawButton(context2, 640, 390, "RESTART", true);
      this.drawButton(context2, 640, 460, "MAIN MENU", true);
    }
    renderCompletion(context2, levelName) {
      context2.fillStyle = "rgba(7,25,35,0.88)";
      context2.fillRect(0, 0, this.canvas.width, this.canvas.height);
      context2.textAlign = "center";
      context2.fillStyle = "#ffd66b";
      context2.font = "bold 58px Trebuchet MS";
      context2.fillText("SURVIVAL COMPLETE", 640, 250);
      context2.fillStyle = "#eaf4f6";
      context2.font = "28px Trebuchet MS";
      context2.fillText(levelName, 640, 310);
      this.drawButton(context2, 640, 410, "CONTINUE", true);
    }
  };

  // js/level-manager.js
  var LevelManager = class {
    constructor() {
      this.currentLevel = 1;
      this.unlockedLevel2 = false;
    }
    start(levelId) {
      if (levelId === 2 && !this.unlockedLevel2) return false;
      this.currentLevel = levelId;
      return true;
    }
    complete(levelId) {
      if (levelId === 1) this.unlockedLevel2 = true;
    }
  };

  // js/weather.js
  var WeatherSystem = class {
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
      this.wind = Math.max(0, Math.min(
        1,
        this.current.wind + Math.sin(this.time * 0.19) * this.windRange * 0.2
      ));
    }
    render(context2) {
      context2.save();
      context2.fillStyle = "rgba(7,25,35,0.72)";
      context2.fillRect(26, 150, 230, 66);
      context2.fillStyle = "#dcecf3";
      context2.font = "bold 13px Trebuchet MS";
      context2.fillText("WIND", 42, 173);
      context2.fillStyle = "#79bfe0";
      context2.fillRect(98, 162, 138 * Math.max(0, Math.min(1, this.wind)), 10);
      context2.fillStyle = "#dcecf3";
      context2.fillText("WEATHER", 42, 199);
      context2.fillStyle = this.current.severity >= 3 ? "#f05d67" : "#79bfe0";
      context2.fillText(this.current.name, 138, 199);
      context2.restore();
    }
  };

  // js/wind.js
  var WindHazard = class {
    constructor() {
      this.direction = 1;
      this.intensity = 0.28;
      this.time = 0;
    }
    reset() {
      this.direction = 1;
      this.intensity = 0.28;
      this.time = 0;
    }
    update(dt, weather2) {
      this.time += dt;
      this.intensity = weather2 ? weather2.wind : 0.28;
      if (Math.sin(this.time * 0.09) < -0.86) this.direction = -1;
      if (Math.sin(this.time * 0.09) > 0.86) this.direction = 1;
    }
    getProtection(player2, obstacles) {
      for (const obstacle of obstacles) {
        if (!obstacle.solid) continue;
        const centerX = obstacle.x + obstacle.width / 2;
        const centerY = obstacle.y + obstacle.height / 2;
        const dx = player2.x - centerX;
        const dy = player2.y - centerY;
        const horizontalBehind = this.direction > 0 ? dx < 0 : dx > 0;
        const distance2 = Math.hypot(dx, dy);
        if (horizontalBehind && distance2 < 150) {
          return Math.max(0.55, 1 - distance2 / 150);
        }
      }
      return 0;
    }
    exposureTemperatureLoss(player2, obstacles) {
      const protection = this.getProtection(player2, obstacles);
      return this.intensity * (1 - protection) * 0.72;
    }
    render(context2) {
      context2.save();
      context2.fillStyle = "rgba(7,25,35,0.72)";
      context2.fillRect(26, 220, 230, 54);
      context2.fillStyle = "#dcecf3";
      context2.font = "bold 13px Trebuchet MS";
      context2.fillText("WIND DANGER", 42, 244);
      const arrow = this.direction > 0 ? ">>> EAST" : "<<< WEST";
      context2.fillStyle = this.intensity > 0.65 ? "#f05d67" : "#79bfe0";
      context2.fillText(arrow, 42, 264);
      context2.restore();
    }
  };

  // js/blizzard.js
  var BlizzardSystem = class {
    constructor() {
      this.reset();
    }
    reset() {
      this.state = "clear";
      this.timer = 0;
      this.warningDuration = 12;
      this.duration = 28;
      this.recoveryDuration = 18;
    }
    update(dt, weather2) {
      this.timer += dt;
      if (this.state === "clear" && weather2.severity >= 2 && this.timer > 34) {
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
    render(context2) {
      if (this.state === "clear") return;
      context2.save();
      context2.textAlign = "center";
      context2.fillStyle = "rgba(7,25,35,0.82)";
      context2.fillRect(390, 136, 500, 64);
      const messages = {
        warning: "BLIZZARD WARNING - RETURN TO SHELTER",
        active: "BLIZZARD ACTIVE - FIND SHELTER",
        recovery: "BLIZZARD PASSING - CONDITIONS IMPROVING"
      };
      context2.fillStyle = this.state === "active" ? "#f05d67" : "#ffd66b";
      context2.font = "bold 20px Trebuchet MS";
      context2.fillText(messages[this.state], 640, 174);
      context2.restore();
    }
  };

  // js/shelters.js
  var ShelterManager = class {
    constructor(levelId = 1) {
      this.shelters = levelId === 2 ? [
        { x: 100, y: 580, width: 180, height: 110, name: "WEST CABIN" },
        { x: 1010, y: 150, width: 170, height: 125, name: "RIDGE HUT" }
      ] : [];
    }
    reset(levelId) {
      this.shelters = levelId === 2 ? [
        { x: 100, y: 580, width: 180, height: 110, name: "WEST CABIN" },
        { x: 1010, y: 150, width: 170, height: 125, name: "RIDGE HUT" }
      ] : [];
    }
    contains(entity) {
      return this.shelters.find((shelter) => {
        const insideStructure = entity.x >= shelter.x && entity.x <= shelter.x + shelter.width && entity.y >= shelter.y && entity.y <= shelter.y + shelter.height;
        const nearStructure = entity.x >= shelter.x - 72 && entity.x <= shelter.x + shelter.width + 72 && entity.y >= shelter.y - 72 && entity.y <= shelter.y + shelter.height + 72;
        return nearStructure && !insideStructure;
      }) || null;
    }
    render(context2) {
      for (const shelter of this.shelters) {
        context2.save();
        context2.fillStyle = "#53666d";
        context2.fillRect(shelter.x, shelter.y, shelter.width, shelter.height);
        context2.fillStyle = "#7f9aa1";
        context2.beginPath();
        context2.moveTo(shelter.x - 12, shelter.y);
        context2.lineTo(shelter.x + shelter.width / 2, shelter.y - 62);
        context2.lineTo(shelter.x + shelter.width + 12, shelter.y);
        context2.closePath();
        context2.fill();
        context2.fillStyle = "rgba(255,211,107,0.22)";
        context2.fillRect(shelter.x + 18, shelter.y + 25, 42, 35);
        context2.fillStyle = "#dcecf3";
        context2.font = "bold 12px Trebuchet MS";
        context2.textAlign = "center";
        context2.fillText(shelter.name, shelter.x + shelter.width / 2, shelter.y + 94);
        context2.restore();
      }
    }
  };

  // js/audio.js
  var AudioSystem = class {
    constructor() {
      this.context = null;
      this.muted = false;
    }
    unlock() {
      if (!this.context) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) this.context = new AudioContext();
      }
      if (this.context && this.context.state === "suspended") this.context.resume();
    }
    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }
    tone(frequency = 440, duration = 0.08, volume = 0.035, type = "sine") {
      if (this.muted) return;
      this.unlock();
      if (!this.context) return;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(volume, this.context.currentTime);
      gain.gain.exponentialRampToValueAtTime(1e-3, this.context.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start();
      oscillator.stop(this.context.currentTime + duration);
    }
    event(name) {
      const effects2 = {
        resource: [620, 0.08, 0.025, "triangle"],
        firewood: [180, 0.12, 0.03, "square"],
        food: [420, 0.1, 0.022, "sine"],
        medicine: [760, 0.14, 0.024, "sine"],
        warning: [110, 0.28, 0.04, "sawtooth"],
        complete: [880, 0.35, 0.035, "triangle"],
        failure: [70, 0.5, 0.05, "sawtooth"]
      };
      const effect = effects2[name];
      if (effect) this.tone(...effect);
    }
  };

  // js/effects.js
  var EffectsSystem = class {
    constructor() {
      this.effects = [];
    }
    reset() {
      this.effects = [];
    }
    addCollection(x, y, color = "#ffd66b") {
      this.effects.push({ type: "collection", x, y, color, life: 0.7, maxLife: 0.7 });
    }
    addSmoke(x, y) {
      this.effects.push({
        type: "smoke",
        x: x + (Math.random() - 0.5) * 12,
        y: y - 50,
        life: 1.4,
        maxLife: 1.4
      });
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
    render(context2) {
      for (const effect of this.effects) {
        const alpha = Math.max(0, effect.life / effect.maxLife);
        context2.save();
        context2.globalAlpha = alpha;
        if (effect.type === "collection") {
          context2.fillStyle = effect.color;
          context2.beginPath();
          context2.arc(effect.x, effect.y, 5 + alpha * 8, 0, Math.PI * 2);
          context2.fill();
        } else {
          context2.fillStyle = "#d6e1e4";
          context2.beginPath();
          context2.arc(effect.x, effect.y, 8 + (1 - alpha) * 12, 0, Math.PI * 2);
          context2.fill();
        }
        context2.restore();
      }
    }
  };

  // js/main.js
  var canvas = document.querySelector("#game-canvas");
  var context = canvas.getContext("2d");
  var loadingScreen = document.querySelector("#loading-screen");
  var state = new StateManager("menu");
  var world = new World(1);
  var input = new InputManager();
  var player = new Player(330, 520);
  var collision = new CollisionSystem(false);
  var survival = new SurvivalStatus();
  var campfire = new Campfire(640, 500);
  var inventory = new Inventory();
  var resources = new ResourceManager(1);
  var tutorial = new Tutorial(LEVELS[1]);
  var levelManager = new LevelManager();
  var ui = new GameUI(canvas, state, input);
  var weather = new WeatherSystem(LEVELS[2].weather);
  var wind = new WindHazard();
  var blizzard = new BlizzardSystem();
  var shelters = new ShelterManager(1);
  var audio = new AudioSystem();
  var effects = new EffectsSystem();
  var levelStatus = "playing";
  function resetLevel(levelId) {
    levelManager.currentLevel = levelId;
    const level = LEVELS[levelId];
    player.x = level.player.x;
    player.y = level.player.y;
    survival.reset();
    inventory.reset();
    campfire.reset();
    resources.reset(level.resources);
    world.obstacles = levelId === 2 ? [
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
    wind.reset();
    blizzard.reset();
    shelters.reset(levelId);
    weather.reset();
    audio.unlock();
    effects.reset();
    tutorial.reset();
    levelStatus = "playing";
    state.set("playing");
  }
  canvas.addEventListener("click", (event) => {
    const rect = canvas.getBoundingClientRect();
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    if (state.is("menu")) {
      if (y > 296 && y < 354) resetLevel(1);
      if (y > 366 && y < 424) resetLevel(1);
      if (y > 436 && y < 494 && levelManager.unlockedLevel2) resetLevel(2);
    }
    if (state.is("paused")) {
      if (y > 286 && y < 344) state.set("playing");
      if (y > 356 && y < 414) resetLevel(levelManager.currentLevel);
      if (y > 426 && y < 484) state.set("menu");
    }
    if (state.is("complete") && y > 376 && y < 434) {
      levelManager.complete(levelManager.currentLevel);
      state.set("menu");
    }
    if (state.is("failed")) {
      if (y > 326 && y < 394) resetLevel(levelManager.currentLevel);
      if (y > 396 && y < 464) state.set("menu");
    }
  });
  resources.reset([
    { type: "firewood", x: 220, y: 520 },
    { type: "firewood", x: 470, y: 350 },
    { type: "firewood", x: 760, y: 590 },
    { type: "food", x: 980, y: 570 },
    { type: "food", x: 1080, y: 400 },
    { type: "medicine", x: 820, y: 210 }
  ]);
  var engine = new GameEngine(canvas, context, state);
  engine.update = (dt) => {
    if (state.is("menu") || state.is("paused") || state.is("complete") || state.is("failed")) {
      input.endFrame();
      return;
    }
    world.update(dt);
    effects.update(dt);
    if (levelManager.currentLevel === 2) {
      weather.update(dt);
      wind.update(dt, weather);
      blizzard.update(dt, weather.current);
    }
    player.update(dt, input, world, world.obstacles);
    if (levelManager.currentLevel === 1 && player.moving) tutorial.advance("move");
    campfire.update(dt);
    if (campfire.active && Math.random() < dt * 3) effects.addSmoke(campfire.x, campfire.y);
    resources.update(dt);
    survival.update(dt, campfire.active && campfire.contains(player));
    if (levelManager.currentLevel === 1 && survival.temperature < 36) tutorial.advance("temperature");
    if (levelManager.currentLevel === 2) {
      const windLoss = wind.exposureTemperatureLoss(player, world.obstacles);
      const shelter = shelters.contains(player);
      const shelterMultiplier = shelter ? 0.22 : 1;
      survival.temperature = Math.max(0, survival.temperature - windLoss * blizzard.exposureMultiplier * shelterMultiplier * dt);
    }
    if (input.consume("KeyE")) {
      const nearbyResource = resources.nearest(player);
      if (nearbyResource) {
        resources.collect(nearbyResource, inventory);
        effects.addCollection(nearbyResource.x, nearbyResource.y);
        audio.event("resource");
        tutorial.advance(nearbyResource.type === "firewood" ? "wood" : "consumables");
      }
      if (campfire.contains(player) && inventory.items.firewood > 0) {
        campfire.addFuel(inventory);
        audio.event("firewood");
        tutorial.advance("fire");
      }
    }
    if (input.consume("KeyF") && inventory.consume("food", 1)) {
      survival.eat();
      audio.event("food");
    }
    if (input.consume("KeyM") && inventory.consume("medicine", 1)) {
      survival.heal();
      audio.event("medicine");
    }
    if (levelStatus === "playing" && state.is("playing")) {
      const level = LEVELS[levelManager.currentLevel];
      const enough = inventory.collected.firewood >= level.firewoodRequired && inventory.collected.food >= level.foodRequired && inventory.collected.medicine >= level.medicineRequired && survival.temperature >= 30;
      const reachedDestination = level.destination ? Math.hypot(player.x - level.destination.x, player.y - level.destination.y) <= level.destination.radius : true;
      if (enough && reachedDestination) {
        levelStatus = "complete";
        levelManager.complete(levelManager.currentLevel);
        state.set("complete");
      }
      if (survival.health <= 0 || survival.temperature <= 0) {
        levelStatus = "failed";
        state.set("failed");
      }
    }
    input.endFrame();
  };
  engine.render = () => {
    if (state.is("menu")) {
      world.render(context);
      ui.renderMainMenu(context, levelManager.unlockedLevel2);
      return;
    }
    world.render(context);
    collision.renderDebug(context, player, world.obstacles);
    player.render(context);
    resources.render(context);
    if (levelManager.currentLevel === 2) {
      const destination = LEVELS[2].destination;
      context.save();
      context.strokeStyle = "#ffd66b";
      context.lineWidth = 5;
      context.setLineDash([12, 8]);
      context.beginPath();
      context.arc(destination.x, destination.y, destination.radius, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = "#ffd66b";
      context.font = "bold 13px Trebuchet MS";
      context.textAlign = "center";
      context.fillText("SURVIVAL BEACON", destination.x, destination.y - 78);
      context.restore();
    }
    inventory.render(context);
    ui.renderGameplayHUD(
      context,
      LEVELS[levelManager.currentLevel],
      inventory,
      survival,
      campfire,
      levelManager.currentLevel === 2 ? weather : null,
      levelManager.currentLevel === 2 ? blizzard : null
    );
    tutorial.update(context);
    if (levelManager.currentLevel === 2) {
      weather.render(context);
      wind.render(context);
      blizzard.render(context);
      if (blizzard.visibility < 1) {
        context.save();
        context.fillStyle = `rgba(225,238,242,${(1 - blizzard.visibility) * 0.42})`;
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.restore();
      }
    }
    campfire.render(context);
    campfire.renderFuelBar(context);
    survival.render(context);
    shelters.render(context);
    effects.render(context);
    if (survival.temperature < 30 || survival.health < 30 || survival.hunger > 75) {
      context.save();
      context.fillStyle = "rgba(120,20,28,0.88)";
      context.fillRect(460, 78, 360, 42);
      context.textAlign = "center";
      context.fillStyle = "#fff0f0";
      context.font = "bold 16px Trebuchet MS";
      context.fillText(
        survival.hunger > 75 ? "SURVIVAL DANGER - EAT / WARM UP" : "SURVIVAL DANGER - WARM UP",
        640,
        104
      );
      context.restore();
    }
    if (state.is("paused")) ui.renderPause(context);
    if (state.is("complete")) ui.renderCompletion(context, LEVELS[levelManager.currentLevel].name);
    if (state.is("failed")) {
      const reason = survival.temperature <= 0 ? "Body temperature reached a critical zero." : survival.hunger >= 100 ? "Starvation caused your health to reach zero." : "Health reached zero.";
      ui.renderFailure(context, reason);
    }
  };
  window.addEventListener("keydown", (event) => {
    if (event.code === "KeyQ") audio.toggleMute();
    if (event.code === "Escape") {
      if (state.is("playing")) state.set("paused");
      else if (state.is("paused")) state.set("playing");
    }
  });
  engine.start();
  window.Frostbound = { canvas, context, state };
  window.addEventListener("load", () => {
    window.setTimeout(() => {
      loadingScreen.classList.add("hidden");
      state.set("menu");
    }, 900);
  });
})();
