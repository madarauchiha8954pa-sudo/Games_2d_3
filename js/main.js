import { StateManager } from "./state.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const loadingScreen = document.querySelector("#loading-screen");
const state = new StateManager("loading");

window.Frostbound = { canvas, context, state };

window.addEventListener("load", () => {
  window.setTimeout(() => {
    loadingScreen.classList.add("hidden");
    state.set("boot");
  }, 900);
});
