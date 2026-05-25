# Spatial Hall

A spatial operating environment for Windows. Not a web app. Not a dashboard. Not a game menu.

Open the app and you enter a **digital space** — a quiet, architectural, breathing environment that responds to your presence. Modes are not themes. Modes are **worlds**.

## Concept

- **Spatial OS** — the system feels like a place, not a page
- **Worlds, not themes** — switching modes reconfigures the space architecturally
- **Stillness** — the space learns to be quiet when you are
- **Architectural weight** — rear walls, overhead structures, floor planes that never move
- **Human presence camera** — a person standing still, breathing quietly. No cinematic drones

## Tech

| Layer | Stack |
|-------|-------|
| Window | Tauri v2 (Rust) — fullscreen, frameless |
| 3D Environment | React Three Fiber + Three.js |
| UI | React 18 + TypeScript + TailwindCSS |
| Animation | Framer Motion + RAF |
| State | Zustand |

## Status

**v0.6** — Spatial Architecture & World Transition

- [x] World state machine with 4-phase transitions
- [x] Architectural anchors (rear wall, overhead, floor)
- [x] Spatial calm state (16s inactivity → near-frozen standby)
- [x] Deterministic midground layouts (zero random)
- [x] Per-world spatial personality (composition, density, depth)
- [x] Human-presence camera (asymmetric breathing only)
- [ ] Foreground layer (v0.7)
- [ ] Content integration within worlds (v0.8)

## Dev

```bash
npm install
npm run dev        # Vite dev server at localhost:1420
npx tauri dev      # Full Tauri desktop window
npx tauri build    # Production build
```
