# JAYASURYA WORLD

> **Where Vision Becomes Legacy** — An immersive 3D WebGL architectural storytelling experience built with **Three.js**, **Lenis**, custom **GLSL shaders**, and **Web Audio API**.

---

## Features

- **Preloader & Entry Gate**: Warm marble backdrop with a carved-to-gilded `JAYASURYA WORLD` wordmark, mouse-tilt perspective, progress bar, and `ENTER JAYASURYA WORLD` transition.
- **Continuous 5-Chapter 3D Promenade**: One physically connected architectural world along a closed `CatmullRomCurve3` camera spline (`01 → 02 → 03 → 04 → 05 → 01`):
  1. **Chapter 01 — Where Vision Becomes Legacy**: Marble entry plaza, reflective pools, lantern pedestals, and wide-opening wooden doors inside a beveled terracotta archway.
  2. **Chapter 02 — The First Step Matters**: Ascending 20-step veined-marble staircase flanked by terraced olive trees leading up to a cream stone portal.
  3. **Chapter 03 — Where Vision Meets Endurance**: Open circular reflecting rotunda with a curved colonnade, cypresses, and connected side-wing classical pavilions.
  4. **Chapter 04 — Opening Doors To Tomorrow**: Sweeping S-curved marble viaduct bridge lined with agave planters and lantern pedestals.
  5. **Chapter 05 — Building What's Never Been Built**: Symmetry-framed twin circular pools courtyard facing a monumental triple-stepped portal, looping smoothly back to Chapter 01.
- **Custom Shaders & Post-Processing**:
  - Animated GLSL Fresnel water shader with sky/sun reflections and expanding pool ripples.
  - Atmospheric sky gradient dome, volumetric sunbeams, floating dust motes, wind-swaying foliage, and animated birds.
  - `EffectComposer` + `UnrealBloomPass` + `OutputPass` lighting pipeline.
- **Interactive HUD & Story Mode**:
  - Persistent top bar (`JAYASURYA WORLD` logo chip, `ABOUT` modal, `MUSIC` toggle with animated sine wave & synthesized Web Audio ambient pad).
  - Right chapter navigation rail with animated SVG marks.
  - `KNOW MORE` Story Mode with mosaic transition, nocturnal lighting, floating embers, word-by-word illuminated subtitles, and progress fuse.
  - Custom `HOLD TO DISCOVER` pointer cursor with progress arc and release ripple.

---

## Tech Stack

- [Vite](https://vite.dev/)
- [Three.js](https://threejs.org/) (`EffectComposer`, `UnrealBloomPass`, custom GLSL `ShaderMaterial`)
- [Lenis](https://lenis.darkroom.engineering/) (infinite smooth scroll)
- Web Audio API (procedural harmonic soundscape)

---

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
└── src
    ├── main.js                # App orchestration, Lenis scroll, HUD, Story Mode
    ├── audio/
    │   └── soundscape.js      # Procedural Web Audio ambient pad & chimes
    ├── data/
    │   └── chapters.js        # 5 chapters metadata & Story Mode subtitles
    ├── scene/
    │   ├── architecture.js    # Beveled arches, colonnades, pavilions, foliage
    │   ├── textures.js        # Procedural marble, terracotta, cloud textures
    │   ├── water.js           # Custom GLSL water & sunbeam shaders
    │   └── world.js           # Three.js world, continuous spline & bloom
    ├── styles/
    │   └── main.css           # HUD, preloader, modals, cursor & responsive CSS
    └── ui/
        └── cursor.js          # Custom cursor & hold-to-discover controller
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```
