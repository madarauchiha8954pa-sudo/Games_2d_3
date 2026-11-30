export class LevelManager {
  constructor() {
    this.currentLevel = 1;
    this.unlockedLevel2 = false;
  }
  start(levelId) {
    if (levelId === 2 && !this.unlockedLevel2) return false;
    this.currentLevel = levelId;
    return true;
  }
  complete(levelId) {
    if (levelId === 1) this.unlockedLevel2 = true;
  }
}
