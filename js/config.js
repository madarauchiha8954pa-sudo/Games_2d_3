export const CONFIG = Object.freeze({
  canvas: { width: 1280, height: 720 },
  player: {
    width: 38,
    height: 58,
    speed: 190,
    collisionInsetX: 8,
    collisionInsetY: 12
  },
  survival: {
    temperatureDrop: 0.38,
    temperatureDanger: 30,
    temperatureMinimum: 18,
    temperatureMaximum: 38,
    healthLossPerSecond: 3.2,
    starvationHealthLossPerSecond: 12,
    hungerGainPerSecond: 0.8,
    foodHungerRestore: 28,
    medicineHealthRestore: 35
  },
  campfire: {
    radius: 180,
    startFuel: 28,
    fuelBurnRate: 0.42,
    fuelPerWood: 18,
    maxFuel: 100
  },
  resources: {
    inventoryLimit: 99
  }
});
