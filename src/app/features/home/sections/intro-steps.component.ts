import { Component, inject } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';
import { StepsCardsComponent } from './steps-cards.component';
import { PastelPortalComponent } from './pastel-portal.component';
import { BuilderShowcaseComponent } from './builder-showcase.component';

/**
 * Below-hero intro per the original: very large thin bottom-left style
 * heading with Book a Call / "Get started — it's free", the pastel
 * portal flanked by pale pink panels, the builder editor showcase with
 * its floating Experience pill, then the three-step strip.
 */
@Component({
  selector: 'app-intro-steps',
  standalone: true,
  imports: [StepsCardsComponent, PastelPortalComponent, BuilderShowcaseComponent],
  template: `
    <section class="section intro" id="get-started">
      <div class="intro-head">
        <h2>{{ config.intro.heading }}</h2>
        <div class="cta-row">
          <a class="btn-outline" href="#experts" (click)="go($event, '#experts')">
            {{ config.brand.secondaryCta }}
          </a>
          <a class="btn-solid" href="#showcase" (click)="go($event, '#showcase')">
            {{ config.intro.primaryCta }}
          </a>
        </div>
      </div>

      <app-pastel-portal />
      <app-builder-showcase />
      <app-steps-cards />
    </section>
  `,
  styles: [
    `
      .intro{width:min(1420px,calc(100vw - 40px));padding-top:6rem}
      .intro-head{max-width:1240px;margin:0 auto 4.2rem}
      h2{margin:0;color:#fff;font-weight:200;letter-spacing:-.024em;line-height:1.08;
        font-size:clamp(2.5rem,5.4vw,4.9rem);max-width:1020px;text-wrap:balance}
      .cta-row{display:flex;gap:.85rem;flex-wrap:wrap;margin-top:2.3rem}
      .btn-outline,.btn-solid{display:inline-flex;align-items:center;padding:.92rem 2.1rem;
        border-radius:999px;font-size:1.02rem;font-weight:500;text-decoration:none;white-space:nowrap;
        transition:transform .22s ease,background .22s ease,box-shadow .22s ease}
      .btn-outline{color:#fff;border:1px solid rgba(255,255,255,.5);
        background:rgba(255,255,255,.05);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
      .btn-outline:hover{background:rgba(255,255,255,.15);transform:translateY(-2px)}
      .btn-solid{background:#fff;color:#151b3d;box-shadow:0 12px 36px rgba(8,6,44,.35)}
      .btn-solid:hover{transform:translateY(-2px);box-shadow:0 16px 44px rgba(8,6,44,.42)}
      app-pastel-portal{display:block;margin-bottom:5.5rem}
      app-builder-showcase{display:block;max-width:1240px;margin:0 auto}
      app-steps-cards{display:block;max-width:1240px;margin:0 auto}
      @media (max-width:640px){
        .intro{width:calc(100vw - 28px);padding-top:4.5rem}
        .intro-head{margin-bottom:3rem}
        .btn-outline,.btn-solid{padding:.85rem 1.6rem;font-size:.98rem}
        app-pastel-portal{margin-bottom:4rem}
      }
    `,
  ],
})
export class IntroStepsComponent {
  protected readonly config = PEACHWEB_CONFIG;
  private readonly scroll = inject(ScrollOrchestratorService);

  protected go(event: Event, target: string): void {
    event.preventDefault();
    this.scroll.scrollTo(target);
  }
}
