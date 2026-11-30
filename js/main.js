import { StateManager } from "./state.js";
import { GameEngine } from "./engine.js";
import { World } from "./world.js";
import { InputManager } from "./input.js";
import { Player } from "./player.js";
import { CollisionSystem } from "./collision.js";
import { SurvivalStatus } from "./survival.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const loadingScreen = document.querySelector("#loading-screen");
const state = new StateManager("loading");
const world = new World(1);
const input = new InputManager();
const player = new Player(330, 520);
const collision = new CollisionSystem(false);
const survival = new SurvivalStatus();
const engine = new GameEngine(canvas, context, state);
engine.update = (dt) => {
  world.update(dt);
  player.update(dt, input, world, world.obstacles);
  survival.update(dt, false);
  input.endFrame();
};
engine.render = () => {
  world.render(context);
  collision.renderDebug(context, player, world.obstacles);
  player.render(context);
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
