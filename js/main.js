import { StateManager } from "./state.js";
import { GameEngine } from "./engine.js";
import { World } from "./world.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const loadingScreen = document.querySelector("#loading-screen");
const state = new StateManager("loading");
const world = new World(1);
const engine = new GameEngine(canvas, context, state);
engine.update = (dt) => world.update(dt);
engine.render = () => world.render(context);
engine.start();

window.Frostbound = { canvas, context, state };

window.addEventListener("load", () => {
  window.setTimeout(() => {
    loadingScreen.classList.add("hidden");
    state.set("boot");
  }, 900);
});
