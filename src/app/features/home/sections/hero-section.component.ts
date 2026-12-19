import { Component, inject } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';

@Component({
  selector: 'app-hero-section',
  standalone: true,
  template: `
    <section class="section hero" id="top">
      <div class="hero-copy">
        <p class="eyebrow">✦ No-code WebGL builder</p>
        <h1>{{ config.hero.titleA }}<br /><span class="grad">{{ config.hero.titleB }}</span></h1>
        <p class="sub">{{ config.hero.subcopy }}</p>
        <div class="cta-row">
          <a class="btn primary large" href="#showcase" (click)="go($event, '#showcase')">
            {{ config.brand.primaryCta }} →
          </a>
          <a class="btn ghost large" href="#experts" (click)="go($event, '#experts')">
            {{ config.brand.secondaryCta }}
          </a>
        </div>
        <p class="cue"><span class="cue-dot"></span>{{ config.hero.cue }}</p>
      </div>
    </section>
  `,
  styles: [
    `
      .hero {
        min-height: 100svh;
        display: flex;
        align-items: center;
      }
      .hero-copy { max-width: 720px; }
      .eyebrow {
        color: #7dd3fc;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        font-size: 0.8rem;
      }
      h1 {
        font-size: clamp(2.75rem, 6vw, 5.25rem);
        line-height: 1.05;
        letter-spacing: -0.035em;
        margin: 0.6rem 0 1.2rem;
        color: #fff;
        font-weight: 800;
      }
      .grad {
        background: linear-gradient(135deg, #ff7e5f 0%, #feb47b 50%, #ec4899 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
      .sub {
        color: #cbd5e1;
        font-size: clamp(1.05rem, 2vw, 1.3rem);
        line-height: 1.55;
        max-width: 560px;
      }
      .cta-row {
        display: flex;
        gap: 0.8rem;
        flex-wrap: wrap;
        margin-top: 2rem;
      }
      .cue {
        margin-top: 3.2rem;
        color: #94a3b8;
        display: flex;
        align-items: center;
        gap: 0.6rem;
        font-size: 0.95rem;
      }
      .cue-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #38bdf8;
        box-shadow: 0 0 12px #38bdf8;
        animation: bob 1.8s ease-in-out infinite;
      }
      @keyframes bob {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(6px); }
      }
    `,
  ],
})
export class HeroSectionComponent {
  protected readonly config = PEACHWEB_CONFIG;
  private readonly scroll = inject(ScrollOrchestratorService);

  protected go(event: Event, target: string): void {
    event.preventDefault();
    this.scroll.scrollTo(target);
  }
}
