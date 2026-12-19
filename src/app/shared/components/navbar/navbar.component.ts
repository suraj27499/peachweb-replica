import { Component, inject } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  template: `
    <header class="nav" [class.compact]="scroll.scrolled()">
      <a class="brand" href="#top" (click)="go($event, '#top')">
        <span class="mark" aria-hidden="true"></span>
        {{ config.brand.name }}
      </a>
      <nav class="links" aria-label="Primary">
        @for (item of config.nav; track item) {
          <a href="#" (click)="go($event, anchorFor(item))">{{ item }}<span class="chev">▾</span></a>
        }
      </nav>
      <div class="ctas">
        <a class="btn ghost" href="#experts" (click)="go($event, '#experts')">{{ config.brand.secondaryCta }}</a>
        <a class="btn primary" href="#showcase" (click)="go($event, '#showcase')">{{ config.brand.primaryCta }}</a>
      </div>
    </header>
  `,
  styles: [
    `
      .nav {
        position: fixed;
        top: 14px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 50;
        width: min(1240px, calc(100vw - 32px));
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1.25rem;
        padding: 0.85rem 1.25rem;
        border-radius: 20px;
        background: rgba(15, 23, 42, 0.52);
        border: 1px solid rgba(255, 255, 255, 0.11);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        pointer-events: auto;
        transition: padding 0.35s ease, background 0.35s ease;
      }
      .nav.compact {
        padding: 0.55rem 1.25rem;
        background: rgba(11, 19, 43, 0.72);
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        color: #fff;
        font-weight: 800;
        font-size: 1.2rem;
        text-decoration: none;
        letter-spacing: -0.02em;
      }
      .mark {
        width: 26px;
        height: 26px;
        border-radius: 50% 50% 46% 54%;
        background: radial-gradient(circle at 35% 30%, #feb47b, #ec4899 60%, #38bdf8);
        box-shadow: 0 0 18px rgba(236, 72, 153, 0.6);
      }
      .links {
        display: flex;
        gap: 1.4rem;
      }
      .links a {
        color: #cbd5e1;
        text-decoration: none;
        font-size: 0.95rem;
        font-weight: 500;
      }
      .links a:hover { color: #fff; }
      .chev { font-size: 0.65rem; margin-left: 0.25rem; opacity: 0.7; }
      .ctas { display: flex; gap: 0.6rem; }
      @media (max-width: 900px) {
        .links { display: none; }
      }
      @media (max-width: 560px) {
        .btn.ghost { display: none; }
      }
    `,
  ],
})
export class NavbarComponent {
  protected readonly config = PEACHWEB_CONFIG;
  protected readonly scroll = inject(ScrollOrchestratorService);

  protected anchorFor(item: string): string {
    const map: Record<string, string> = {
      'Use Cases': '#use-cases',
      Resources: '#awards',
      Pricing: '#experts',
      Features: '#features',
      Gallery: '#showcase',
      Blog: '#awards',
    };
    return map[item] ?? '#top';
  }

  protected go(event: Event, target: string): void {
    event.preventDefault();
    this.scroll.scrollTo(target);
  }
}
