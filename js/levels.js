export const LEVELS = {
  1: {
    name: "ICE CAMP",
    subtitle: "Survive the abandoned camp",
    player: { x: 330, y: 520 },
    firewoodRequired: 3,
    foodRequired: 2,
    medicineRequired: 1,
    resources: [
      { type: "firewood", x: 220, y: 520 }, { type: "firewood", x: 470, y: 350 },
      { type: "firewood", x: 760, y: 590 }, { type: "firewood", x: 1160, y: 300 },
      { type: "food", x: 980, y: 570 }, { type: "food", x: 1080, y: 400 },
      { type: "medicine", x: 820, y: 210 }
    ]
  },
  2: {
    name: "FROZEN WILDERNESS",
    subtitle: "Endure the wind beyond camp",
    player: { x: 150, y: 520 },
    firewoodRequired: 4,
    foodRequired: 3,
    medicineRequired: 1,
    destination: { x: 1180, y: 540, radius: 62 },
    resources: [
      { type: "firewood", x: 220, y: 230, covered: true }, { type: "firewood", x: 420, y: 630, covered: true },
      { type: "firewood", x: 760, y: 180, covered: true }, { type: "firewood", x: 1120, y: 620, covered: true },
      { type: "food", x: 530, y: 300, covered: true }, { type: "food", x: 1020, y: 390, covered: true },
      { type: "food", x: 1180, y: 160, covered: true }, { type: "medicine", x: 850, y: 610, covered: true }
    ],
    weather: { windBase: 0.28, windRange: 0.62, blizzardReady: true }
  }
};
