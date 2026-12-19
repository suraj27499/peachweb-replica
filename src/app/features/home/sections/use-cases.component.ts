import { Component, inject, signal } from '@angular/core';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';
import { WebglEngineService } from '../../../core/services/webgl-engine.service';

interface UseCase {
  title: string;
  body: string;
  hue: number;
}

/**
 * Four very large dark navy-purple USE CASE cards in a diagonal staircase:
 * each sticks with a growing top offset and alternating x alignment, so
 * later cards overlap earlier ones while scrolling. Hovering still focuses
 * the matching orbital artifact in the 3D scene. Reduced motion gets a
 * plain static stack.
 */
@Component({
  selector: 'app-use-cases',
  standalone: true,
  template: `
    <section class="section use-cases" id="use-cases" aria-label="Use cases">
      <div class="rows">
        @for (useCase of useCases; track useCase.title; let i = $index) {
          <article
            class="card use-case-card"
            data-interactive
            [attr.data-hover-index]="i"
            [class.active]="hovered() === i"
            [class.shift]="i % 2 === 1"
            [style.--hue]="useCase.hue"
            [style.--stick-top.px]="92 + i * 30"
            [style.z-index]="i + 1"
            (mouseenter)="hover(i)"
            (mouseleave)="hover(-1)"
          >
            <div class="copy">
              <p class="pill">Use Case</p>
              <h3>{{ useCase.title }}</h3>
              <p class="body">{{ useCase.body }}</p>
              <a
                class="btn ghost large"
                href="#showcase"
                (click)="go($event, '#showcase')"
                [attr.aria-label]="'Explore Now — ' + useCase.title"
              >
                Explore Now
              </a>
            </div>
            <div class="visual" aria-hidden="true">
              <span class="orb"></span>
              <span class="ring"></span>
              <span class="ring small"></span>
              <span class="floor"></span>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .rows {
        display: flex;
        flex-direction: column;
        gap: 3.2rem;
        padding-bottom: 4rem;
      }
      .use-case-card {
        position: sticky;
        top: var(--stick-top);
        display: grid;
        grid-template-columns: 1.02fr 0.98fr;
        gap: 3rem;
        align-items: center;
        width: 94%;
        min-height: 580px;
        padding: 3.6rem;
        border-radius: 32px;
        overflow: hidden;
        border: 1px solid rgba(195, 179, 255, 0.24);
        background:
          radial-gradient(ellipse 75% 70% at 88% 8%, hsla(var(--hue), 90%, 55%, 0.34), transparent 60%),
          radial-gradient(ellipse 60% 55% at 4% 100%, rgba(0, 160, 200, 0.16), transparent 62%),
          linear-gradient(155deg, #1b1250 0%, #130b3e 52%, #0b1533 100%);
        box-shadow: 0 40px 90px rgba(2, 1, 16, 0.65);
        transition: border-color 0.35s ease, box-shadow 0.35s ease;
      }
      /* Diagonal staircase: alternate cards step right. */
      .use-case-card.shift { align-self: flex-end; }
      .use-case-card.active {
        border-color: rgba(0, 240, 255, 0.6);
        box-shadow: 0 44px 100px rgba(2, 1, 16, 0.7), 0 0 0 1px rgba(0, 240, 255, 0.25);
      }
      .pill {
        display: inline-block;
        margin: 0;
        padding: 0.44rem 1.05rem;
        border: 1px solid rgba(45, 230, 205, 0.85);
        border-radius: 999px;
        color: #5ff2dd;
        font-size: 0.78rem;
        font-weight: 600;
        letter-spacing: 0.18em;
        text-transform: uppercase;
      }
      h3 {
        margin: 1.5rem 0 1rem;
        color: #fff;
        font-size: clamp(3rem, 6vw, 5.2rem);
        font-weight: 250;
        line-height: 1.02;
        letter-spacing: -0.035em;
      }
      .body {
        margin: 0 0 2.4rem;
        max-width: 42ch;
        color: rgba(240, 242, 255, 0.82);
        font-size: 1.14rem;
        line-height: 1.6;
      }
      .visual {
        position: relative;
        align-self: stretch;
        min-height: 400px;
        border-radius: 24px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.13);
        background:
          radial-gradient(circle at 68% 26%, hsla(var(--hue), 95%, 70%, 0.85), transparent 55%),
          radial-gradient(circle at 20% 84%, hsla(calc(var(--hue) + 60), 90%, 58%, 0.55), transparent 55%),
          linear-gradient(162deg, hsl(var(--hue), 64%, 20%), #0b1533 84%);
      }
      .orb {
        position: absolute;
        right: 15%; top: 19%;
        width: 168px; height: 168px;
        border-radius: 50% 50% 46% 54%;
        background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.95), hsla(var(--hue),95%,64%,.55) 55%, transparent 76%);
        box-shadow: 0 0 76px hsla(var(--hue), 95%, 64%, 0.75);
        transition: transform 0.5s ease;
      }
      .use-case-card.active .orb { transform: scale(1.1) translateY(-8px); }
      .ring {
        position: absolute;
        right: 5%; top: 7%;
        width: 290px; height: 290px;
        border-radius: 50%;
        border: 1px solid hsla(var(--hue), 95%, 84%, 0.45);
      }
      .ring.small {
        right: auto; left: 9%; top: auto; bottom: 13%;
        width: 140px; height: 140px;
      }
      .floor {
        position: absolute;
        left: -14%; right: -14%; bottom: -30%;
        height: 56%;
        border-radius: 50% 50% 0 0;
        background: linear-gradient(180deg, hsla(calc(var(--hue) + 40), 85%, 60%, 0.42), transparent 80%);
      }
      @media (max-width: 900px) {
        .rows { gap: 2rem; }
        .use-case-card {
          grid-template-columns: 1fr;
          width: 100%;
          min-height: 0;
          padding: 2.2rem 1.7rem;
          gap: 1.8rem;
          top: calc(var(--stick-top) - 34px);
        }
        .visual { min-height: 230px; }
        .orb { width: 118px; height: 118px; }
        .ring { width: 200px; height: 200px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .use-case-card { position: static; }
      }
    `,
  ],
})
export class UseCasesComponent {
  protected readonly hovered = signal(-1);
  private readonly engine = inject(WebglEngineService);
  private readonly scroll = inject(ScrollOrchestratorService);

  protected readonly useCases: UseCase[] = [
    {
      title: 'Ecommerce',
      body: 'Turn product pages into interactive 3D showcases shoppers can spin, zoom and explore — built to lift conversions.',
      hue: 199,
    },
    {
      title: 'Tech',
      body: 'High-performance WebGL visuals for launches and product stories, smooth on every device with no code.',
      hue: 258,
    },
    {
      title: 'Creative',
      body: 'Drag-and-drop scenes with keyframe animation, so portfolio and campaign sites land the wow factor.',
      hue: 322,
    },
    {
      title: 'Storytelling',
      body: 'Scroll-triggered 3D scenes unfold chapter by chapter, pulling visitors through your narrative.',
      hue: 16,
    },
  ];

  protected hover(index: number): void {
    this.hovered.set(index);
    // Bring the matching orbital artifact into focus in the 3D scene.
    this.engine.setArtifactFocus(index);
  }

  protected go(event: Event, target: string): void {
    event.preventDefault();
    this.scroll.scrollTo(target);
  }
}
