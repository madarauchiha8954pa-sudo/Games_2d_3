import { CONFIG } from "./config.js";

export class Inventory {
  constructor() {
    this.items = { firewood: 0, food: 0, medicine: 0 };
    this.collected = { firewood: 0, food: 0, medicine: 0 };
  }
  reset() {
    this.items = { firewood: 0, food: 0, medicine: 0 };
    this.collected = { firewood: 0, food: 0, medicine: 0 };
  }
  add(type, amount = 1) {
    if (!(type in this.items)) return false;
    if (this.items[type] >= CONFIG.resources.inventoryLimit) return false;
    this.items[type] = Math.min(CONFIG.resources.inventoryLimit, this.items[type] + amount);
    this.collected[type] = (this.collected[type] || 0) + amount;
    return true;
  }
  consume(type, amount = 1) {
    if (!(type in this.items) || this.items[type] < amount) return false;
    this.items[type] -= amount;
    return true;
  }
  canTake(type, amount) {
    return type in this.items && (amount < 0 || this.items[type] >= amount);
  }
  render(context) {
    context.save();
    context.fillStyle = "rgba(7,25,35,0.82)";
    context.fillRect(1042, 22, 212, 112);
    context.font = "bold 14px Trebuchet MS";
    context.fillStyle = "#eaf4f6";
    context.fillText("INVENTORY", 1060, 46);
    const labels = [
      ["FIREWOOD", "firewood", "#e4b278"],
      ["FOOD", "food", "#7eb57a"],
      ["MEDICINE", "medicine", "#d66d80"]
    ];
    labels.forEach((label, index) => {
      const y = 68 + index * 23;
      context.fillStyle = label[2];
      context.fillRect(1060, y - 10, 10, 10);
      context.fillStyle = "#eaf4f6";
      context.fillText(label[0], 1080, y);
      context.textAlign = "right";
      context.fillText(String(this.items[label[1]]), 1236, y);
      context.textAlign = "left";
    });
    context.restore();
  }
}
