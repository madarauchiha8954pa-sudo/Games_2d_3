export class InputManager {
  constructor() {
    this.keys = new Set();
    this.pressed = new Set();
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
}
