import { StateManager } from "./state.js";
import { GameEngine } from "./engine.js";
import { World } from "./world.js";
import { InputManager } from "./input.js";
import { Player } from "./player.js";
import { CollisionSystem } from "./collision.js";
import { SurvivalStatus } from "./survival.js";
import { Campfire } from "./campfire.js";
import { Inventory } from "./inventory.js";
import { ResourceManager } from "./resources.js";
import { LEVELS } from "./levels.js";
import { Tutorial } from "./tutorial.js";
import { GameUI } from "./ui.js";
import { LevelManager } from "./level-manager.js";
import { WeatherSystem } from "./weather.js";
import { WindHazard } from "./wind.js";
import { BlizzardSystem } from "./blizzard.js";
import { ShelterManager } from "./shelters.js";
import { AudioSystem } from "./audio.js";
import { EffectsSystem } from "./effects.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const loadingScreen = document.querySelector("#loading-screen");
const state = new StateManager("menu");
const world = new World(1);
const input = new InputManager();
const player = new Player(330, 520);
const collision = new CollisionSystem(false);
const survival = new SurvivalStatus();
const campfire = new Campfire(640, 500);
const inventory = new Inventory();
const resources = new ResourceManager(1);
const tutorial = new Tutorial(LEVELS[1]);
const levelManager = new LevelManager();
const ui = new GameUI(canvas, state, input);
const weather = new WeatherSystem(LEVELS[2].weather);
const wind = new WindHazard();
const blizzard = new BlizzardSystem();
const shelters = new ShelterManager(1);
const audio = new AudioSystem();
const effects = new EffectsSystem();
let levelStatus = "playing";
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
  { type: "firewood", x: 220, y: 520 }, { type: "firewood", x: 470, y: 350 },
  { type: "firewood", x: 760, y: 590 }, { type: "food", x: 980, y: 570 },
  { type: "food", x: 1080, y: 400 }, { type: "medicine", x: 820, y: 210 }
]);
const engine = new GameEngine(canvas, context, state);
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
    survival.temperature = Math.max(0, survival.temperature -
      windLoss * blizzard.exposureMultiplier * shelterMultiplier * dt);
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
    const enough =
      inventory.collected.firewood >= level.firewoodRequired &&
      inventory.collected.food >= level.foodRequired &&
      inventory.collected.medicine >= level.medicineRequired &&
      survival.temperature >= 30;
    const reachedDestination = level.destination
      ? Math.hypot(player.x - level.destination.x, player.y - level.destination.y) <= level.destination.radius
      : true;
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
      640, 104
    );
    context.restore();
  }
  if (state.is("paused")) ui.renderPause(context);
  if (state.is("complete")) ui.renderCompletion(context, LEVELS[levelManager.currentLevel].name);
  if (state.is("failed")) {
    const reason = survival.temperature <= 0
      ? "Body temperature reached a critical zero."
      : survival.hunger >= 100
        ? "Starvation caused your health to reach zero."
      : "Health reached zero.";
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
