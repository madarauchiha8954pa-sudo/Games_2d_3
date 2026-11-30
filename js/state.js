export class StateManager {
  constructor(initialState = "loading") {
    this.state = initialState;
    this.previousState = null;
  }

  set(nextState) {
    if (nextState !== this.state) {
      this.previousState = this.state;
      this.state = nextState;
    }
  }

  is(state) {
    return this.state === state;
  }

  resumePrevious() {
    if (this.previousState) this.set(this.previousState);
  }
}
