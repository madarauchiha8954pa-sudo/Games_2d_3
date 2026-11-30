export class ShelterManager {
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
      const insideStructure =
        entity.x >= shelter.x && entity.x <= shelter.x + shelter.width &&
        entity.y >= shelter.y && entity.y <= shelter.y + shelter.height;
      const nearStructure =
        entity.x >= shelter.x - 72 && entity.x <= shelter.x + shelter.width + 72 &&
        entity.y >= shelter.y - 72 && entity.y <= shelter.y + shelter.height + 72;
      return nearStructure && !insideStructure;
    }) || null;
  }

  render(context) {
    for (const shelter of this.shelters) {
      context.save();
      context.fillStyle = "#53666d";
      context.fillRect(shelter.x, shelter.y, shelter.width, shelter.height);
      context.fillStyle = "#7f9aa1";
      context.beginPath();
      context.moveTo(shelter.x - 12, shelter.y);
      context.lineTo(shelter.x + shelter.width / 2, shelter.y - 62);
      context.lineTo(shelter.x + shelter.width + 12, shelter.y);
      context.closePath();
      context.fill();
      context.fillStyle = "rgba(255,211,107,0.22)";
      context.fillRect(shelter.x + 18, shelter.y + 25, 42, 35);
      context.fillStyle = "#dcecf3";
      context.font = "bold 12px Trebuchet MS";
      context.textAlign = "center";
      context.fillText(shelter.name, shelter.x + shelter.width / 2, shelter.y + 94);
      context.restore();
    }
  }
}
