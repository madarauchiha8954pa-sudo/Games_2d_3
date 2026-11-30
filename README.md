# FROSTBOUND: ICE CAMP

A lightweight, single-screen HTML5 Canvas survival game built with vanilla JavaScript.

## Features

- Two playable levels: Ice Camp and Frozen Wilderness
- WASD and arrow-key movement
- Delta-time movement and survival calculations
- Temperature, health, and hunger systems
- Campfire fuel and warmth radius
- Firewood, food, and medicine inventory
- Tutorial objectives and Level 2 unlocking
- Directional wind, weather states, blizzards, shelters, and snow-covered supplies
- Pause, restart, completion, failure, and menu transitions
- Synthesized Web Audio with mute control

## Run

The game can be opened directly through `index.html`. It also runs through any local HTTP server:

```bash
python -m http.server 8080
```

Open `http://localhost:8080`.

## Controls

- WASD / Arrow keys: Move
- E: Collect supplies or add firewood to the campfire
- F: Consume food
- M: Use medicine
- Q: Mute/unmute audio
- ESC: Pause/resume

## Level 1: Ice Camp

Collect 3 firewood, 2 food, and 1 medicine while keeping temperature at or above 30. The tutorial teaches movement, warmth, collection, and inventory use.

## Level 2: Frozen Wilderness

Collect 4 firewood, 3 food, and 1 medicine, survive changing weather and wind, use shelters and the campfire, then reach the Survival Beacon.

## Survival Mechanics

- Cold reduces body temperature over time.
- Severe cold reduces health.
- Hunger rises over time and contributes to health loss.
- Campfire warmth restores temperature.
- Shelters reduce wind exposure.
- Strong wind and blizzards increase temperature loss.
- Firewood fuel is consumed gradually and can be replenished.

## Project Structure

- `index.html`: Direct and hosted browser entry point
- `style.css`: Layout and loading screen
- `js/game.bundle.js`: Offline-compatible browser bundle
- `js/main.js`: Game integration and update loop
- `js/world.js`: Terrain and environmental obstacles
- `js/player.js`: Player movement and rendering
- `js/survival.js`: Temperature, health, and hunger
- `js/campfire.js`: Heat and fuel behavior
- `js/weather.js`: Weather states and transitions
- `js/wind.js`: Directional wind exposure
- `js/blizzard.js`: Blizzard warning and recovery
- `js/shelters.js`: Protected shelter zones
- `js/resources.js`: Collectibles and scarcity
- `js/ui.js`: Menus and HUD

## Known Limitations

- Audio is synthesized through Web Audio and has no external music files.
- Completion evaluation is code-driven and does not replace manual gameplay testing.
