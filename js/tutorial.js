export class Tutorial {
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
  reset() { this.step = 0; }
  update(context) {
    context.save();
    context.fillStyle = "rgba(7,25,35,0.92)";
    context.fillRect(340, 646, 600, 58);
    context.strokeStyle = "rgba(121,191,224,0.55)";
    context.strokeRect(340, 646, 600, 58);
    context.fillStyle = "#bce3ef";
    context.font = "bold 13px Trebuchet MS";
    context.textAlign = "center";
    context.fillText(`GUIDANCE ${this.step + 1}/${this.steps.length}`, 640, 667);
    context.fillStyle = "#ffffff";
    context.font = "15px Trebuchet MS";
    context.fillText(this.steps[this.step], 640, 691);
    context.restore();
  }
  advance(action) {
    const expected = [
      "move", "temperature", "wood", "fire", "consumables", "complete"
    ];
    if (expected[this.step] === action && this.step < this.steps.length - 1) this.step++;
  }
  complete() { return this.step === this.steps.length - 1; }
}
