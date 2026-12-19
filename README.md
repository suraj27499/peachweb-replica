# PeachWeb Replica

An Angular + Three.js recreation of the PeachWeb.io immersive 3D SaaS landing
page, aligned to the original's structure, copy and theme, over a procedural
bioluminescent underwater "Sea World" (jellyfish, plankton, volumetric
caustics, a fish mascot and a footer reef) with scroll-driven camera
choreography.

> Original implementation built from a design specification. No PeachWeb
> proprietary assets are used — every 3D element is procedural. This replica
> is not deployed; there is no live link.

## Alignment summary

Matched to the original's homepage, top to bottom:

- **Preloader** — black screen, gradient peach mark + lowercase "peachweb"
  wordmark, cycling status lines, dotted spinner, "Need help?" pill.
- **Nav** — gradient peach mark + wordmark top-left; frosted translucent
  centre pill (Product / Use Cases / Resources / Pricing, thin white text)
  with large white mega-menu dropdowns; **Login**, outlined Book a Call and
  solid white Get Started top-right; collapses to a menu button on mobile.
- **Centred hero** — thin white "3D Websites in Minutes", "No-Code Builder
  for WebGL 3D Websites" subtitle, centred Book a Call / Get Started pills,
  mouse-icon "Scroll down & dive in" cue at the bottom, jellyfish scene
  behind.
- **Intro** — large "No-Code Builder for WebGL 3D Websites." heading, then a
  **pastel portal** (arched dawn-gradient scene with dunes, reflective water,
  bubbles and a leaping fish, flanked by pale pink panels).
- **Builder editor mockup** — procedural editor chrome (toolbar, layers,
  canvas, inspector) showing the no-code builder, with steps cards.
- **Awards** — "Trusted by the Best" with **three** award cards.
- **Launch band + showcase gallery** — caption-free masonry gallery of
  procedural gradient tiles (no filter chips, no captions), "Browse 3D
  Websites" CTA.
- **Use cases** — four sticky stacking cards (Ecommerce, Product Launches,
  Portfolios, Brand Experiences).
- **Experts** band with the steps strip repeated ("Tell us About Yourself"
  appears twice, as on the original).
- **Keyword marquee** — all ten keywords (Wow Factor, Stand Out, Captivate,
  Innovative, Best Visuals, Engaging, Interactive, WebGL, Cinematic,
  Storytelling) with a portrait card in the marquee.
- **Final CTA band** and a **reef footer** — coral/reef scene along the
  bottom, Home/Blog links, "Peach Worlds Ltd © 2025".
- **Fixed side elements** — Awwwards "W. HONORS" tab on the right edge and a
  "Need help?" pill bottom-right.
- **Fish mascot** — procedural clownfish that swims a scroll-keyed path:
  hero bottom, across the awards, a large blurred foreground pass mid-page,
  down to the footer reef.

## Stack

- **Angular 20** — standalone components, Signals, lazy-loaded home route
- **Three.js** (WebGL2) — custom GLSL shaders, `postprocessing` bloom
- **Lenis** smooth scroll + **GSAP ScrollTrigger**, driven from one unified
  `gsap.ticker` outside Angular's zone
- **Playwright** — automated visual/console/overflow/alignment audit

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
scroll positions, pointer-events pass-through, CTA scrolling, and alignment
copy (nav order + Login, centred hero, three awards, marquee keywords,
footer, caption-free gallery, Awwwards tab / Need help), and writes
screenshots to `screenshots/`. Run `npm run build` first. If Playwright's
bundled Chromium is unavailable, `playwright.config.ts` falls back to a
system sandbox Chromium when present; otherwise run
`npx playwright install chromium`.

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
                                      # damping, pointer parallax, fish
                                      # path, disposal
      sea-world-scene.builder.ts      # procedural jellyfish, fish, reef,
                                      # plankton, crystals
      scroll-orchestrator.service.ts  # Lenis + GSAP unified ticker, CTA
                                      # scroll resync + stall fallback
      asset-loader.service.ts         # preloader progress
  shared/components/                  # preloader, navbar, webgl-canvas
  features/home/sections/             # hero, intro steps, pastel portal,
                                      # builder showcase, awards, CTA band,
                                      # showcase gallery, use cases,
                                      # experts, keyword marquee, footer
tests/visual-audit.spec.ts            # Playwright self-verification
```

Key mechanics:

- Fixed WebGL canvas at `z-index: 0`; scrolling DOM at `z-index: 10` with
  `pointer-events: none`, restored on interactive elements only.
- Camera follows a `CatmullRomCurve3` spline through the config waypoints,
  with FOV and background colour interpolated per section and
  frame-rate-independent exponential damping for scroll and pointer.
- CTA anchor scrolling resyncs Lenis to the actual scroll position before
  animating (native/programmatic jumps can leave its internal state stale),
  and a watchdog falls back to a native jump if the smooth-scroll animation
  stalls (starved rAF / heavy frame) — cancelled by any user scroll gesture.
- Mobile (<768px): bloom disabled, DPR clamped to 1.5, plankton halved.
  `prefers-reduced-motion`: no Lenis, instant anchor jumps, camera spline
  frozen, calm static scene.
- Strict GPU disposal on destroy (geometries, materials, composer, renderer).

## Customising

Edit `src/app/core/config/peachweb-site.config.ts` — copy, colours, camera
waypoints and optional external `.glb`/HDRI URLs all live there. The scene
is fully procedural by default (`customJellyfishGlbUrl: null`).

## Verification (2026-12-20)

- `npx ng build --configuration production` — passes, zero errors (only
  component-style budget warnings).
- `npm run test:audit` — **3/3 passed**: desktop audit (no console/shader
  errors, no horizontal overflow across scroll positions, whitespace clicks
  reach the canvas, navbar Get Started CTA scrolls to the intro section),
  mobile audit at 390x844 (no overflow, no errors), and alignment-copy audit
  (nav order + Login, centred hero copy/cue, three award cards, steps strip
  twice, caption-free gallery, four use-case cards, Awwwards tab + Need
  help, all ten marquee keywords, footer links/copyright). Screenshots in
  `screenshots/` (gitignored) were also inspected visually; the hero scroll
  cue now sits on a frosted pill so it stays readable over the fish, and the
  mobile subtitle/cue clear the Awwwards tab and Need help pill.
- A single-file preview (`peachweb-preview.html`, gitignored, not uploaded)
  is generated from the production build with everything inlined and
  verified headlessly over `file://` at 390x844 (title, H1, canvas, no
  console errors besides font loading).

## Fidelity limits

- Everything visual is a **procedural approximation**: jellyfish, fish,
  reef, portal, editor mockup, gallery tiles and award/marquee artwork are
  generated with Three.js shaders, SVG and CSS gradients. **No original
  PeachWeb assets, images or videos are used** (showcase tiles are gradient
  artwork, not the original's videos), and the original site's WebGL never
  finished loading during our checks, so its live scene could not be
  verified side by side.
- Typography approximates the original's proprietary Neue Haas Display with
  Inter light/regular (Instrument Serif italic for accent words).
- **Subpages are scroll anchors, not pages**: nav dropdown, Login, Pricing
  and footer links smooth-scroll to homepage sections. There is no auth,
  checkout, blog or builder app behind them, and the Awwwards tab / socials
  are inert.
- Preloader progress is staged for the procedural scene; it reports real
  progress only when external asset URLs are configured.
- **Not deployed** — no live URL; run locally or open the single-file
  preview.
