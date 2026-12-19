import { Component, inject } from '@angular/core';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';

interface Award {
  label: string;
  title: string;
  body: string;
  cta: string;
  anchor: string;
  visual: 'trophy' | 'diorama' | 'shell';
}

/**
 * Three large tall award cards on deep purple, as on the original:
 * outlined pill label, huge thin heading, small body, white pill CTA and a
 * CSS 3D-ish scene filling the lower half. Copy/visuals hardcoded here
 * because the shared config only carries the first two cards.
 */
@Component({
  selector: 'app-awards',
  standalone: true,
  template: `
    <section class="section awards" id="awards" aria-label="Awards">
      <div class="grid">
        @for (award of awards; track award.title) {
          <article class="card award-card" data-interactive>
            <p class="label">{{ award.label }}</p>
            <h3>{{ award.title }}</h3>
            <p class="body">{{ award.body }}</p>
            <a
              class="btn primary"
              [href]="award.anchor"
              (click)="go($event, award.anchor)"
              [attr.aria-label]="award.cta + ' — ' + award.title"
            >
              {{ award.cta }}
            </a>
            <div class="visual" [attr.data-visual]="award.visual" aria-hidden="true">
              @switch (award.visual) {
                @case ('trophy') {
                  <span class="ribbon r1"></span>
                  <span class="ribbon r2"></span>
                  <svg class="trophy" viewBox="0 0 120 150" fill="none">
                    <defs>
                      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stop-color="#fff3c4" />
                        <stop offset="0.45" stop-color="#f5c451" />
                        <stop offset="1" stop-color="#b97a1e" />
                      </linearGradient>
                    </defs>
                    <path d="M28 12h64v34c0 24-14 40-32 40S28 70 28 46V12Z" fill="url(#gold)" />
                    <path d="M28 22H10c0 22 9 34 24 38M92 22h18c0 22-9 34-24 38"
                      stroke="url(#gold)" stroke-width="7" fill="none" />
                    <path d="M54 86h12v22H54zM40 108h40l5 14H35l5-14Z" fill="url(#gold)" />
                    <path d="M60 30l4.5 10 11 1.2-8.2 7.4 2.3 10.8L60 53.8l-9.6 5.6 2.3-10.8-8.2-7.4 11-1.2L60 30Z"
                      fill="#fff8dd" opacity="0.9" />
                  </svg>
                  <span class="peach-sphere"></span>
                  <span class="plinth"></span>
                }
                @case ('diorama') {
                  <span class="cloud c1"></span>
                  <span class="cloud c2"></span>
                  <span class="bubble b1"></span>
                  <span class="bubble b2"></span>
                  <span class="bubble b3"></span>
                  <span class="hill h-back"></span>
                  <span class="hill h-mid"></span>
                  <span class="hill h-front"></span>
                  <span class="sun"></span>
                }
                @default {
                  <span class="shell"></span>
                  <span class="shell-glow"></span>
                  <span class="bubble b1"></span>
                  <span class="bubble b2"></span>
                }
              }
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .awards { padding-top: 4rem; }
      .grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1.25rem;
      }
      .award-card {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        min-height: 640px;
        padding: 2.2rem 2rem 0;
        border-radius: 28px;
        overflow: hidden;
        border: 1px solid rgba(195, 179, 255, 0.22);
        background:
          radial-gradient(ellipse 90% 55% at 50% -10%, rgba(83, 40, 255, 0.5), transparent 65%),
          linear-gradient(175deg, #2a1a63 0%, #1c1149 55%, #140a38 100%);
        box-shadow: 0 30px 70px rgba(4, 2, 24, 0.55);
        transition: transform 0.4s ease, border-color 0.4s ease;
      }
      .award-card:hover {
        transform: translateY(-8px);
        border-color: rgba(0, 240, 255, 0.45);
      }
      .label {
        margin: 0;
        padding: 0.42rem 1rem;
        border: 1px solid rgba(246, 245, 255, 0.55);
        border-radius: 999px;
        color: #fff;
        font-size: 0.78rem;
        font-weight: 500;
        letter-spacing: 0.16em;
        text-transform: uppercase;
      }
      h3 {
        margin: 1.4rem 0 0.8rem;
        color: #fff;
        font-size: clamp(2rem, 2.9vw, 2.85rem);
        font-weight: 250;
        line-height: 1.08;
        letter-spacing: -0.03em;
      }
      .body {
        margin: 0 0 1.6rem;
        color: rgba(246, 245, 255, 0.78);
        font-size: 0.98rem;
        line-height: 1.55;
        max-width: 30ch;
      }
      .visual {
        position: relative;
        align-self: stretch;
        flex: 1;
        min-height: 270px;
        margin: 1.8rem -2rem 0;
        overflow: hidden;
      }
      /* (a) Trophy scene */
      .visual[data-visual='trophy'] {
        background:
          radial-gradient(circle at 50% 30%, rgba(255, 214, 140, 0.28), transparent 55%),
          radial-gradient(circle at 82% 78%, rgba(255, 120, 190, 0.3), transparent 55%);
      }
      .trophy {
        position: absolute;
        left: 50%;
        bottom: 52px;
        width: 138px;
        transform: translateX(-58%) rotate(-4deg);
        filter: drop-shadow(0 22px 26px rgba(0, 0, 0, 0.5));
      }
      .peach-sphere {
        position: absolute;
        right: 13%;
        bottom: 58px;
        width: 86px;
        height: 86px;
        border-radius: 50% 50% 46% 54%;
        background: radial-gradient(circle at 32% 28%, #ffe9d6, #ffb59e 45%, #f2789f 82%);
        box-shadow: 0 18px 34px rgba(0, 0, 0, 0.45), inset -10px -12px 24px rgba(150, 40, 90, 0.45);
      }
      .ribbon {
        position: absolute;
        width: 190px;
        height: 34px;
        border-radius: 999px;
        background: linear-gradient(90deg, transparent, rgba(255, 143, 199, 0.85), rgba(195, 179, 255, 0.7), transparent);
        filter: blur(1px);
      }
      .ribbon.r1 { left: -30px; top: 52px; transform: rotate(-24deg); }
      .ribbon.r2 { right: -40px; top: 110px; transform: rotate(20deg); }
      .plinth {
        position: absolute;
        left: 8%;
        right: 8%;
        bottom: 0;
        height: 58px;
        border-radius: 14px 14px 0 0;
        background: linear-gradient(180deg, #4b2b96, #241257);
        box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.28), 0 -12px 34px rgba(0, 0, 0, 0.35);
      }
      /* (b) Pastel landscape diorama */
      .visual[data-visual='diorama'] {
        background: linear-gradient(180deg, #bfe3ff 0%, #f6d9f2 52%, #ffd9c9 100%);
      }
      .sun {
        position: absolute;
        right: 16%;
        top: 34px;
        width: 62px;
        height: 62px;
        border-radius: 50%;
        background: radial-gradient(circle at 38% 34%, #fffbe8, #ffd98a 70%);
        box-shadow: 0 0 44px rgba(255, 205, 110, 0.85);
      }
      .cloud {
        position: absolute;
        height: 30px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.92);
        box-shadow: 22px 8px 0 -4px rgba(255, 255, 255, 0.85), -20px 10px 0 -6px rgba(255, 255, 255, 0.8);
      }
      .cloud.c1 { left: 12%; top: 46px; width: 92px; }
      .cloud.c2 { right: 30%; top: 104px; width: 64px; opacity: 0.85; }
      .hill { position: absolute; left: -18%; right: -18%; border-radius: 50% 50% 0 0; }
      .hill.h-back { bottom: 66px; height: 130px; background: linear-gradient(180deg, #f7b8dd, #e58fd0); }
      .hill.h-mid { bottom: 30px; height: 118px; left: -30%; background: linear-gradient(180deg, #ff9ec7, #f2789f); }
      .hill.h-front { bottom: -46px; height: 118px; right: -34%; background: linear-gradient(180deg, #c3b3ff, #8a6fe8); }
      .bubble {
        position: absolute;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.75);
        background: radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.12) 62%);
      }
      .bubble.b1 { left: 16%; bottom: 118px; width: 30px; height: 30px; }
      .bubble.b2 { left: 30%; bottom: 66px; width: 18px; height: 18px; }
      .bubble.b3 { right: 20%; bottom: 140px; width: 22px; height: 22px; }
      /* (c) Glossy spiral shell */
      .visual[data-visual='shell'] {
        background:
          radial-gradient(circle at 50% 58%, rgba(138, 111, 232, 0.42), transparent 62%),
          radial-gradient(circle at 18% 16%, rgba(0, 240, 255, 0.18), transparent 50%);
      }
      .shell {
        position: absolute;
        left: 50%;
        bottom: 26px;
        width: 250px;
        height: 250px;
        transform: translateX(-50%) rotate(-18deg);
        border-radius: 50% 50% 48% 52% / 56% 56% 44% 44%;
        background:
          radial-gradient(circle at 34% 26%, rgba(255, 255, 255, 0.85), transparent 34%),
          repeating-radial-gradient(circle at 62% 64%, #3a1c78 0 14px, #5b2a9e 14px 27px, #241257 27px 40px, #7a4fd0 40px 47px);
        box-shadow:
          inset -26px -30px 54px rgba(8, 3, 32, 0.75),
          inset 16px 20px 40px rgba(220, 200, 255, 0.35),
          0 34px 60px rgba(0, 0, 0, 0.55);
      }
      .shell::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: conic-gradient(from 210deg at 62% 64%, transparent 0 42%, rgba(255, 143, 199, 0.35) 52%, transparent 64%);
      }
      .shell-glow {
        position: absolute;
        left: 50%;
        bottom: 8px;
        width: 270px;
        height: 40px;
        transform: translateX(-50%);
        border-radius: 50%;
        background: radial-gradient(ellipse, rgba(138, 111, 232, 0.55), transparent 70%);
        filter: blur(6px);
      }
      .visual[data-visual='shell'] .bubble.b1 { left: 14%; bottom: auto; top: 40px; }
      .visual[data-visual='shell'] .bubble.b2 { left: auto; right: 15%; bottom: auto; top: 86px; width: 20px; height: 20px; }
      @media (max-width: 1020px) {
        .grid { grid-template-columns: 1fr; }
        .award-card { min-height: 560px; }
        h3 { font-size: clamp(2.1rem, 8vw, 2.9rem); }
      }
    `,
  ],
})
export class AwardsComponent {
  private readonly scroll = inject(ScrollOrchestratorService);

  protected readonly awards: Award[] = [
    {
      label: 'Award Winning',
      title: '4x No-Code Site of the Month',
      body: 'Beating Wix, Webflow and Wordpress.',
      cta: 'Get Started',
      anchor: '#get-started',
      visual: 'trophy',
    },
    {
      label: 'Trend Setting',
      title: 'Top Web Design Trend 2025',
      body: 'Muzli claims interactive 3D elements are transforming web design.',
      cta: 'Explore Now',
      anchor: '#showcase',
      visual: 'diorama',
    },
    {
      label: 'Scalable',
      title: 'Trusted by the Best',
      body: 'Used by designers behind The Simpsons, Futurama and Humanity Protocol.',
      cta: 'Explore Features',
      anchor: '#use-cases',
      visual: 'shell',
    },
  ];

  protected go(event: Event, target: string): void {
    event.preventDefault();
    this.scroll.scrollTo(target);
  }
}
