# Discovery Drive 3D

A **single standalone 3D game: discovering with the car**. Story refactored from racing to **exploration/discovery**,
with **car bugs to fix — of tires and directions**. One file, zero assets, no build step.
Three.js r128 + a pure, unit-tested car-physics module. **Graphics: High · Optimization: xHigh.**

Not related to any other project. Procedural everything: world, car, scenery, lighting.

## Run

- **One file, double-click:** `dist/race-car-3d.html` (built by `./build.sh`, runtime inlined)
- **From source:** open `index.html` (keep `three.min.js` + `car-physics.js` in the same folder)
- **Local server:** `python3 -m http.server 8000` → http://127.0.0.1:8000/
- **Rebuild single-file:** `./build.sh`
- **Test physics:** `node test-physics.js`

Any modern browser with WebGL.

## Controls

| Input | Action |
| --- | --- |
| `W` / `↑` | Accelerate |
| `S` / `↓` | Brake / reverse |
| `A` `D` / `←` `→` | Steer |
| `Space` | Handbrake / drift |
| `C` | Cycle camera (CHASE / CLOSE / HOOD) |
| `R` | Restart race |

## The game (story: discovering with the car, fixing bugs of tires + directions)

- Procedural **closed-loop world** (Catmull-Rom, ~735 m): asphalt, red/white kerbs, guardrails, scenery.
- **Discovery, not racing:** 8 hidden **points of interest** (viewpoints, a tire graveyard, a rusted direction sign, overlooks,
  spring, pit-stop shack, wildflowers, mystery milestone) scattered around; drive near to discover; completion screen.
- **Car repair / bug fixes:** corrected a **steering inversion** (left no longer goes right), **tire axle** sign,
  **wheel-spin** rate; `fixBug(name)`; `world.bugsFixed`. **No AI opponents.**
- **Driving:** real car physics (below), chase camera, corrected left/right.
- **Car physics** (`car-physics.js`, no DOM, no Three dependency): engine force, braking, reverse, drag + rolling resistance,
  **lateral slip & grip**, speed-sensitive steering, **handbrake drift**, **off-track penalty**, speed caps, barrier collision + wall slide,
  weight-transfer tilt, spinning wheels, brake lights. Pure `createCar` + `stepCar(car, input, dt, surface)`.
- **Timing**: elapsed time, distance driven, **top speed**; discovery counter; `R` reset.
- **Quality presets**: `GRAPHICS_QUALITY='High'` (pixel-ratio cap 2.0, 2048² PCFSoft shadows, sRGB + ACES, antialias) +
  `OPTIMIZATION_LEVEL='xHigh'` (adaptive resolution w/ floor, shadow cadence, `dt` clamp `[0,0.05]`, own clock, frustum culling,
  instanced rails/trees, throttled HUD). `__game.quality()`.

## Test hooks

`window.__game` → `state()`, `quality()`, `step(dt,n)`, `resetWorld()`, `resetRace()`, `fixBug()`, `discoveries`, `cars`, `keys`, `scene`, `renderer`, `camera`, `THREE`.
`state()` → phase, speedKmh, vF/vL, steer, onTrack, discoveries, discoveryTotal, distanceKm, bugsFixed, topSpeedKmh, resultsVisible…

## Structure

- `index.html` — game (scene, track, cars, race manager, chase cam, HUD, render loop; no build step)
- `car-physics.js` — pure UMD physics, browser + Node
- `three.min.js` — Three.js r128 (MIT)
- `test-physics.js` — Node unit tests
- `build.sh` → `dist/race-car-3d.html`

## License

MIT.
