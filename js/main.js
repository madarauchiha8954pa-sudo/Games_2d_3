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

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const loadingScreen = document.querySelector("#loading-screen");
const state = new StateManager("loading");
const world = new World(1);
const input = new InputManager();
const player = new Player(330, 520);
const collision = new CollisionSystem(false);
const survival = new SurvivalStatus();
const campfire = new Campfire(640, 500);
const inventory = new Inventory();
const resources = new ResourceManager(1);
const tutorial = new Tutorial(LEVELS[1]);
resources.reset([
  { type: "firewood", x: 220, y: 520 }, { type: "firewood", x: 470, y: 350 },
  { type: "firewood", x: 760, y: 590 }, { type: "food", x: 980, y: 570 },
  { type: "food", x: 1080, y: 400 }, { type: "medicine", x: 820, y: 210 }
]);
const engine = new GameEngine(canvas, context, state);
engine.update = (dt) => {
  world.update(dt);
  player.update(dt, input, world, world.obstacles);
  campfire.update(dt);
  resources.update(dt);
  survival.update(dt, campfire.active && campfire.contains(player));
  if (input.consume("KeyE")) {
    const nearbyResource = resources.nearest(player);
    if (nearbyResource) {
      resources.collect(nearbyResource, inventory);
      tutorial.advance(nearbyResource.type === "firewood" ? "wood" : "consumables");
    }
    if (campfire.contains(player) && inventory.items.firewood > 0) {
      campfire.addFuel(inventory);
      tutorial.advance("fire");
    }
  }
  input.endFrame();
};
engine.render = () => {
  world.render(context);
  collision.renderDebug(context, player, world.obstacles);
  player.render(context);
  resources.render(context);
  inventory.render(context);
  tutorial.update(context);
  campfire.render(context);
  campfire.renderFuelBar(context);
  survival.render(context);
};
engine.start();

window.Frostbound = { canvas, context, state };

window.addEventListener("load", () => {
  window.setTimeout(() => {
    loadingScreen.classList.add("hidden");
    state.set("boot");
  }, 900);
});
