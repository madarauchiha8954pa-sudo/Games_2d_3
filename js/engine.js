export class GameEngine {
  constructor(canvas, context, stateManager) {
    this.canvas = canvas;
    this.context = context;
    this.state = stateManager;
    this.lastTime = 0;
    this.accumulator = 0;
    this.update = () => {};
    this.render = () => {};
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
    const dt = Math.min((time - this.lastTime) / 1000 || 0, 0.05);
    this.lastTime = time;
    if (!this.state.is("paused") && !this.state.is("menu")) this.update(dt);
    this.render();
    requestAnimationFrame((nextTime) => this.frame(nextTime));
  }
}
