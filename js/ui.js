export class GameUI {
  constructor(canvas, state, input) {
    this.canvas = canvas;
    this.state = state;
    this.input = input;
  }

  renderMainMenu(context, unlockedLevel2) {
    context.fillStyle = "rgba(5,20,28,0.92)";
    context.fillRect(0, 0, this.canvas.width, this.canvas.height);
    context.textAlign = "center";
    context.fillStyle = "#e8f4f6";
    context.font = "bold 64px Trebuchet MS";
    context.fillText("FROSTBOUND", 640, 210);
    context.fillStyle = "#79bfe0";
    context.font = "bold 24px Trebuchet MS";
    context.fillText("ICE CAMP", 640, 260);
    this.drawButton(context, 640, 330, "START GAME", true);
    this.drawButton(context, 640, 400, "LEVEL 1", true);
    this.drawButton(context, 640, 470, unlockedLevel2 ? "LEVEL 2" : "LEVEL 2 - LOCKED", unlockedLevel2);
    context.textAlign = "left";
  }

  drawButton(context, x, y, text, enabled) {
    context.fillStyle = enabled ? "rgba(105,180,208,0.22)" : "rgba(100,100,100,0.12)";
    context.fillRect(x - 150, y - 34, 300, 58);
    context.strokeStyle = enabled ? "#79bfe0" : "#5f7077";
    context.lineWidth = 2;
    context.strokeRect(x - 150, y - 34, 300, 58);
    context.fillStyle = enabled ? "#eff8fa" : "#829096";
    context.font = "bold 18px Trebuchet MS";
    context.textAlign = "center";
    context.fillText(text, x, y + 3);
  }

  renderPause(context) {
    context.fillStyle = "rgba(3,14,20,0.72)";
    context.fillRect(0, 0, this.canvas.width, this.canvas.height);
    context.textAlign = "center";
    context.fillStyle = "#eaf4f6";
    context.font = "bold 48px Trebuchet MS";
    context.fillText("PAUSED", 640, 230);
    this.drawButton(context, 640, 320, "RESUME - ESC", true);
    this.drawButton(context, 640, 390, "RESTART", true);
    this.drawButton(context, 640, 460, "MAIN MENU", true);
  }

  renderCompletion(context, levelName) {
    context.fillStyle = "rgba(7,25,35,0.88)";
    context.fillRect(0, 0, this.canvas.width, this.canvas.height);
    context.textAlign = "center";
    context.fillStyle = "#ffd66b";
    context.font = "bold 58px Trebuchet MS";
    context.fillText("SURVIVAL COMPLETE", 640, 250);
    context.fillStyle = "#eaf4f6";
    context.font = "28px Trebuchet MS";
    context.fillText(levelName, 640, 310);
    this.drawButton(context, 640, 410, "CONTINUE", true);
  }
}
