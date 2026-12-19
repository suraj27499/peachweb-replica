# PeachWeb Replica

An Angular + Three.js recreation of the PeachWeb.io immersive 3D SaaS landing
page experience: a bioluminescent underwater "Sea World" (procedural
jellyfish, plankton, volumetric caustics) behind glassmorphic SaaS sections,
with scroll-driven camera choreography.

> Original implementation built from a design specification. No PeachWeb
> proprietary assets are used — every 3D element is procedural.

## Stack

- **Angular 20** — standalone components, Signals, lazy-loaded home route
- **Three.js** (WebGL2) — custom GLSL shaders, `postprocessing` bloom
- **Lenis** smooth scroll + **GSAP ScrollTrigger**, driven from one unified
  `gsap.ticker` outside Angular's zone
- **Playwright** — automated visual/console/overflow audit

## Run it

```bash
npm install
npm start          # dev server at http://localhost:4200
npm run build      # production build into dist/peachweb-replica
npm run test:audit # Playwright audit against the production build
```

The audit serves `dist/peachweb-replica/browser` via request interception
(so it also works where the browser cannot reach localhost), checks for
console/shader errors, horizontal overflow at 1440x900 and 390x844 across
scroll positions, and pointer-events pass-through, and writes screenshots
to `screenshots/`. Run `npm run build` first. If Playwright's bundled
Chromium is unavailable, `playwright.config.ts` falls back to a system
sandbox Chromium when present; otherwise run `npx playwright install chromium`.

## Live site

Deployed to GitHub Pages on every push to `main` via
`.github/workflows/deploy-pages.yml`:

**https://suraj27499.github.io/peachweb-replica/**

## Architecture

```
src/app/
  core/
    config/peachweb-site.config.ts   # single source of truth: copy, palette,
                                      # camera waypoints, asset URLs
    shaders/shaders.ts                # custom GLSL (jellyfish, caustics,
                                      # plankton, gallery RGB-shift)
    services/
      webgl-engine.service.ts         # renderer, camera spline, bloom,
                                      # damping, pointer parallax, disposal
      sea-world-scene.builder.ts      # procedural jellyfish/plankton/crystals
      scroll-orchestrator.service.ts  # Lenis + GSAP unified ticker
      asset-loader.service.ts         # preloader progress
  shared/components/                  # preloader, navbar, webgl-canvas
  features/home/sections/             # hero, awards, features, use cases,
                                      # showcase, experts/footer
tests/visual-audit.spec.ts            # Playwright self-verification
```

Key mechanics:

- Fixed WebGL canvas at `z-index: 0`; scrolling DOM at `z-index: 10` with
  `pointer-events: none`, restored on interactive elements only.
- Camera follows a `CatmullRomCurve3` spline through the config waypoints,
  with FOV and background colour interpolated per section and
  frame-rate-independent exponential damping for scroll and pointer.
- Feature-card hover raises the shader glow uniform; use-case hover focuses
  the matching orbital artifact.
- Mobile (<768px): bloom disabled, DPR clamped to 1.5, plankton halved.
  `prefers-reduced-motion`: camera spline frozen, calm static scene.
- Strict GPU disposal on destroy (geometries, materials, composer, renderer).

## Customising

Edit `src/app/core/config/peachweb-site.config.ts` — copy, colours, camera
waypoints and optional external `.glb`/HDRI URLs all live there. The scene
is fully procedural by default (`customJellyfishGlbUrl: null`).

## Verification (2026-12-20)

- `npx ng build --configuration production` — passes, zero errors.
  Initial bundle ~246 kB raw; the WebGL home route is a lazy chunk
  (~810 kB raw / ~186 kB transfer).
- `npx playwright test` — 2 passed (desktop 1440x900, mobile 390x844):
  no console or shader errors, no horizontal overflow at scroll
  0/25/50/75/100%, whitespace clicks reach the canvas, CTA scroll works.
  Screenshots in `screenshots/` (gitignored).

## Limitations

- Showcase thumbnails are CSS-gradient tiles, not DOM-synced WebGL planes.
- The gallery RGB-shift/liquid shader is included in `shaders.ts` but the
  tiles use CSS hover tilt; wiring it to textured planes is a follow-up.
- Preloader progress is staged for the procedural scene; it reports real
  progress only when external asset URLs are configured.
