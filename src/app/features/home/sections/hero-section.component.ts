import { Component, inject } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';

/**
 * Hero per the original: centred thin white "3D Websites in Minutes",
 * smaller "No-Code Builder for WebGL 3D Websites" beneath, outlined
 * Book a Call + solid white Get Started pills centred, and a mouse icon
 * with "Scroll down & dive in" centred at the bottom. The jellyfish
 * WebGL scene sits behind; a soft radial scrim keeps copy readable.
 */
@Component({
  selector: 'app-hero-section',
  standalone: true,
  template: `
    <section class="section hero" id="top">
      <div class="hero-copy">
        <h1>{{ config.hero.title }}</h1>
        <p class="hero-sub">{{ config.hero.subtitle }}</p>
        <div class="cta-row">
          <a class="btn-outline" href="#experts" (click)="go($event, '#experts')">
            {{ config.brand.secondaryCta }}
          </a>
          <a class="btn-solid" href="#get-started" (click)="go($event, '#get-started')">
            {{ config.brand.primaryCta }}
          </a>
        </div>
      </div>
      <p class="cue">
        <span class="mouse" aria-hidden="true"><span class="wheel"></span></span>
        <span>{{ config.hero.cue }}</span>
      </p>
    </section>
  `,
  styles: [
    `
      .hero{min-height:100svh;display:flex;flex-direction:column;align-items:center;
        justify-content:center;text-align:center;position:relative;
        padding-top:7rem;padding-bottom:6.5rem}
      .hero::before{content:'';position:absolute;inset:12% 0 6%;pointer-events:none;
        background:radial-gradient(58% 52% at 50% 46%,rgba(10,8,52,.52),transparent 72%)}
      .hero-copy{position:relative;z-index:1;max-width:1060px}
      h1{margin:0;color:#fff;font-weight:200;letter-spacing:-.022em;line-height:1.06;
        font-size:clamp(2.7rem,6.4vw,5.7rem);text-wrap:balance;
        text-shadow:0 3px 34px rgba(8,6,44,.55)}
      .hero-sub{margin:1.35rem 0 0;color:rgba(255,255,255,.9);font-weight:300;
        font-size:clamp(1.08rem,1.9vw,1.42rem);letter-spacing:.005em;text-wrap:balance;
        text-shadow:0 2px 20px rgba(8,6,44,.6)}
      .cta-row{display:flex;gap:.85rem;flex-wrap:wrap;justify-content:center;margin-top:2.6rem}
      .btn-outline,.btn-solid{display:inline-flex;align-items:center;padding:.92rem 2.1rem;
        border-radius:999px;font-size:1.02rem;font-weight:500;text-decoration:none;white-space:nowrap;
        transition:transform .22s ease,background .22s ease,box-shadow .22s ease}
      .btn-outline{color:#fff;border:1px solid rgba(255,255,255,.55);
        background:rgba(255,255,255,.06);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
      .btn-outline:hover{background:rgba(255,255,255,.17);transform:translateY(-2px)}
      .btn-solid{background:#fff;color:#151b3d;box-shadow:0 12px 36px rgba(8,6,44,.35)}
      .btn-solid:hover{transform:translateY(-2px);box-shadow:0 16px 44px rgba(8,6,44,.42)}
      .cue{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);z-index:1;margin:0;
        display:flex;flex-direction:column;align-items:center;gap:.55rem;
        padding:.7rem 1.15rem .8rem;border-radius:24px;
        background:rgba(10,8,52,.48);border:1px solid rgba(255,255,255,.14);
        backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
        color:rgba(255,255,255,.88);font-size:.95rem;font-weight:300;white-space:nowrap;
        text-shadow:0 2px 16px rgba(8,6,44,.65)}
      .mouse{width:24px;height:38px;border:1.8px solid rgba(255,255,255,.75);border-radius:14px;
        display:flex;justify-content:center;padding-top:7px}
      .wheel{width:4px;height:8px;border-radius:4px;background:rgba(255,255,255,.9);
        animation:wheel 1.9s ease-in-out infinite}
      @keyframes wheel{0%{transform:translateY(0);opacity:1}55%{transform:translateY(10px);opacity:0}
        56%{transform:translateY(0);opacity:0}100%{transform:translateY(0);opacity:1}}
      @media (max-width:640px){
        .hero{padding-top:6rem}
        h1{font-size:clamp(2.45rem,11.5vw,3.4rem)}
        .cta-row{flex-direction:column;align-items:center}
        .btn-outline,.btn-solid{width:min(300px,82vw);justify-content:center}
        /* Keep subtitle clear of the fixed Awwwards tab on the right edge,
           and lift the cue above the fish / Need help pill. */
        .hero-sub{padding-inline:2.7rem}
        .cue{bottom:98px;font-size:.9rem}
      }
      @media (prefers-reduced-motion:reduce){.wheel{animation:none}}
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
