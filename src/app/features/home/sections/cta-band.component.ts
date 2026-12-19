import { Component, inject, input } from '@angular/core';
import type { CtaBand } from '../../../core/config/peachweb-site.config';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';

/**
 * Centred CTA bands, styled per band id to match the original:
 * - launch: huge thin heading with a small CSS fish, Book a Call (outline)
 *   + Browse 3D Websites (solid), sitting directly above the gallery grid.
 * - unlocking: heading + Talk to Us over a fanned carousel of CSS
 *   site-screenshot cards that straighten on hover.
 * - start: final CTA over a CSS reef (coral/seaweed silhouettes, bubbles),
 *   flowing into the footer; "magic" in italic serif.
 */
@Component({
  selector: 'app-cta-band',
  standalone: true,
  template: `
    <section
      class="section band"
      [class.band-launch]="band().id === 'launch'"
      [class.band-unlocking]="band().id === 'unlocking'"
      [class.band-start]="band().id === 'start'"
      [id]="band().id"
    >
      @if (band().id === 'start') {
        <span class="bubble bb1" aria-hidden="true"></span>
        <span class="bubble bb2" aria-hidden="true"></span>
        <span class="bubble bb3" aria-hidden="true"></span>
        <span class="bubble bb4" aria-hidden="true"></span>
      }
      <div class="heading-wrap">
        @if (band().id === 'launch') {
          <svg class="fish" viewBox="0 0 90 48" aria-hidden="true">
            <defs>
              <linearGradient id="fishg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#8ef4ff" />
                <stop offset="0.55" stop-color="#00c8e0" />
                <stop offset="1" stop-color="#ff8fc7" />
              </linearGradient>
            </defs>
            <path d="M6 24C22 8 44 2 62 8c8 3 14 9 17 16-3 7-9 13-17 16-18 6-40 0-56-16Z" fill="url(#fishg)" />
            <path d="M10 24 0 10c7 1 12 5 15 10-3 5-8 9-15 14l10-10Z" fill="#ff8fc7" opacity="0.85" />
            <circle cx="66" cy="20" r="3.2" fill="#120644" />
            <path d="M38 12c6 7 6 17 0 24M50 10c7 8 7 20 0 28" stroke="rgba(255,255,255,.55)"
              stroke-width="2.4" fill="none" stroke-linecap="round" />
          </svg>
        }
        <h2>
          @if (band().id === 'start') {
            Start building <span class="accent">magic</span> today.
          } @else if (band().id === 'launch') {
            Launch your Visually Stunning Interactive 3D Website.
          } @else {
            {{ band().headingLead }}
            <span class="accent">{{ band().headingAccent }}</span>
          }
        </h2>
      </div>
      <div class="cta-row">
        @for (cta of band().ctas; track cta.label) {
          <a
            class="btn large"
            [class.primary]="cta.primary"
            [class.ghost]="!cta.primary"
            [href]="cta.anchor"
            (click)="go($event, cta.anchor)"
          >
            {{ label(cta.label) }}
          </a>
        }
      </div>

      @if (band().id === 'unlocking') {
        <div class="fan" aria-hidden="true">
          @for (card of fanCards; track card.hue; let i = $index) {
            <div
              class="fan-card"
              data-interactive
              [style.--hue]="card.hue"
              [style.--x]="card.x"
              [style.--r]="card.r"
              [style.z-index]="i"
            >
              <span class="chrome"><i></i><i></i><i></i></span>
              <span class="shot-orb"></span>
              <span class="shot-ring"></span>
              <span class="shot-line w60"></span>
              <span class="shot-line w40"></span>
              <span class="shot-pill"></span>
            </div>
          }
        </div>
      }

      @if (band().id === 'start') {
        <svg class="reef" viewBox="0 0 1240 190" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 190V150c60-26 110-8 170-22 70-16 120 10 200 2 90-9 140-30 230-24 80 5 130 26 210 20 90-7 150-28 240-18 70 8 130 24 190 14v68Z"
            fill="#0a1f3d" opacity="0.85" />
          <g fill="#123a5e">
            <path d="M70 190c-4-44 6-70-4-108 16 22 20 44 18 66 8-18 20-30 34-36-10 24-16 48-14 78Z" />
            <path d="M1120 190c-2-40 8-64 0-100 15 20 19 42 17 62 8-16 19-27 32-33-9 22-15 44-13 71Z" />
            <path d="M560 190c-3-34 5-54-3-84 13 17 16 35 14 52 7-14 16-24 27-29-8 19-13 38-11 61Z" />
          </g>
          <g stroke="#e2607f" stroke-width="9" stroke-linecap="round" fill="none">
            <path d="M180 190v-52m0 22-26-22m26 8 24-26" />
            <path d="M1010 190v-58m0 24-28-24m28 10 26-28" />
            <path d="M700 190v-40m0 16-20-18m20 6 19-20" stroke="#f28ba8" />
          </g>
          <g fill="#ff9e7a">
            <circle cx="300" cy="168" r="12" /><circle cx="326" cy="178" r="8" />
            <circle cx="900" cy="172" r="11" /><circle cx="924" cy="182" r="7" />
          </g>
          <path d="M430 190c-3-30 5-48-3-74 12 15 15 31 13 46 6-12 14-21 24-25-7 17-11 34-10 53Z" fill="#17557a" />
          <path d="M820 190c-3-26 4-42-3-64 10 13 13 27 11 40 5-11 12-18 21-22-6 15-10 29-8 46Z" fill="#17557a" />
        </svg>
      }
    </section>
  `,
  styles: [
    `
      .band {
        position: relative;
        text-align: center;
        padding-top: 6rem;
        padding-bottom: 2.5rem;
      }
      .heading-wrap { position: relative; }
      h2 {
        max-width: 920px;
        margin-inline: auto;
        font-size: clamp(2.5rem, 5.4vw, 4.7rem);
        font-weight: 250;
        line-height: 1.08;
        letter-spacing: -0.032em;
      }
      .accent {
        font-family: 'Instrument Serif', Georgia, serif;
        font-style: italic;
        font-weight: 400;
        letter-spacing: -0.01em;
      }
      .cta-row {
        position: relative;
        z-index: 2;
        display: flex;
        gap: 0.8rem;
        justify-content: center;
        flex-wrap: wrap;
        margin-top: 2.2rem;
      }
      /* Launch band + fish */
      .band-launch { padding-top: 6.5rem; padding-bottom: 0.5rem; }
      .fish {
        position: absolute;
        right: 2%;
        top: -34px;
        width: 84px;
        transform: rotate(-8deg);
        filter: drop-shadow(0 10px 22px rgba(0, 200, 224, 0.45));
        animation: swim 5s ease-in-out infinite;
      }
      @keyframes swim {
        0%, 100% { transform: rotate(-8deg) translateY(0); }
        50% { transform: rotate(-3deg) translateY(-9px); }
      }
      /* Unlocking fan carousel */
      .band-unlocking { padding-bottom: 1rem; overflow: clip; }
      .fan {
        position: relative;
        height: 380px;
        margin-top: 3.2rem;
        perspective: 1200px;
      }
      .fan-card {
        position: absolute;
        left: 50%;
        top: 26px;
        width: 300px;
        height: 320px;
        padding: 1rem;
        border-radius: 20px;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background:
          radial-gradient(circle at 72% 22%, hsla(var(--hue), 95%, 72%, 0.85), transparent 55%),
          radial-gradient(circle at 20% 84%, hsla(calc(var(--hue) + 55), 90%, 60%, 0.55), transparent 55%),
          linear-gradient(165deg, hsl(var(--hue), 62%, 22%), #120644 82%);
        box-shadow: 0 34px 70px rgba(3, 1, 20, 0.6);
        transform: translateX(calc(-50% + var(--x))) rotate(var(--r));
        transform-origin: 50% 115%;
        transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.25, 1.2), box-shadow 0.45s ease;
      }
      .fan-card:hover {
        transform: translateX(calc(-50% + var(--x))) translateY(-16px) rotate(0deg) scale(1.05);
        box-shadow: 0 46px 90px rgba(3, 1, 20, 0.7);
        z-index: 20 !important;
      }
      .chrome { display: flex; gap: 6px; }
      .chrome i {
        width: 10px; height: 10px; border-radius: 50%;
        background: rgba(255, 255, 255, 0.55);
      }
      .shot-orb {
        position: absolute; right: 16%; top: 24%;
        width: 104px; height: 104px;
        border-radius: 50% 50% 46% 54%;
        background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.95), hsla(var(--hue),95%,66%,.55) 55%, transparent 76%);
        box-shadow: 0 0 52px hsla(var(--hue), 95%, 66%, 0.75);
      }
      .shot-ring {
        position: absolute; right: 7%; top: 15%;
        width: 168px; height: 168px; border-radius: 50%;
        border: 1px solid hsla(var(--hue), 95%, 84%, 0.5);
      }
      .shot-line {
        display: block; height: 11px; border-radius: 999px;
        background: rgba(255, 255, 255, 0.75); margin-top: 12px;
      }
      .shot-line.w60 { width: 60%; margin-top: 150px; }
      .shot-line.w40 { width: 40%; opacity: 0.6; }
      .shot-pill {
        display: block; width: 104px; height: 30px; margin-top: 20px;
        border-radius: 999px; background: #fff;
      }
      /* Final CTA over reef */
      .band-start {
        padding-top: 8rem;
        padding-bottom: 12rem;
        background:
          radial-gradient(ellipse 80% 60% at 50% 0%, rgba(0, 140, 190, 0.28), transparent 65%),
          linear-gradient(180deg, #071a38 0%, #081c3a 55%, #0a2447 100%);
        box-shadow: 0 0 0 100vmax #081c3a;
        clip-path: inset(0 -100vmax 0 -100vmax);
      }
      .reef {
        position: absolute;
        left: 0; right: 0; bottom: 0;
        width: 100%; height: 190px;
        pointer-events: none;
      }
      .bubble {
        position: absolute;
        border-radius: 50%;
        border: 1px solid rgba(180, 235, 255, 0.6);
        background: radial-gradient(circle at 32% 28%, rgba(255,255,255,.9), rgba(160,225,255,.12) 62%);
        animation: rise 7s ease-in-out infinite;
      }
      .bb1 { left: 9%; bottom: 130px; width: 26px; height: 26px; }
      .bb2 { left: 16%; bottom: 70px; width: 15px; height: 15px; animation-delay: -2s; }
      .bb3 { right: 11%; bottom: 150px; width: 20px; height: 20px; animation-delay: -4s; }
      .bb4 { right: 19%; bottom: 84px; width: 12px; height: 12px; animation-delay: -1s; }
      @keyframes rise {
        0%, 100% { transform: translateY(0); opacity: 0.75; }
        50% { transform: translateY(-26px); opacity: 1; }
      }
      @media (max-width: 760px) {
        .fish { width: 56px; right: 0; top: -26px; }
        .fan { height: 330px; }
        .fan-card { width: 220px; height: 280px; }
        .fan-card:nth-child(1) { --x: -118px; }
        .fan-card:nth-child(2) { --x: -60px; }
        .fan-card:nth-child(4) { --x: 60px; }
        .fan-card:nth-child(5) { --x: 118px; }
        .shot-line.w60 { margin-top: 118px; }
        .band-start { padding-bottom: 10rem; }
      }
      @media (prefers-reduced-motion: reduce) {
        .fish, .bubble { animation: none; }
        .fan-card { transition: none; }
      }
    `,
  ],
})
export class CtaBandComponent {
  readonly band = input.required<CtaBand>();
  private readonly scroll = inject(ScrollOrchestratorService);

  /** Fanned screenshot cards: hue + fan offset/rotation per card. */
  protected readonly fanCards = [
    { hue: 199, x: '-430px', r: '-16deg' },
    { hue: 322, x: '-218px', r: '-8deg' },
    { hue: 258, x: '0px', r: '0deg' },
    { hue: 16, x: '218px', r: '8deg' },
    { hue: 152, x: '430px', r: '16deg' },
  ];

  /** Original launch-band label (config still says "Browse Gallery"). */
  protected label(label: string): string {
    return label === 'Browse Gallery' ? 'Browse 3D Websites' : label;
  }

  protected go(event: Event, target: string): void {
    event.preventDefault();
    this.scroll.scrollTo(target);
  }
}
