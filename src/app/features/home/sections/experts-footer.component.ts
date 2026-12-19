import { Component, inject } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';
import { ScrollOrchestratorService } from '../../../core/services/scroll-orchestrator.service';

@Component({
  selector: 'app-experts-footer',
  standalone: true,
  template: `
    <section class="section" id="experts">
      <div class="glass panel">
        <p class="eyebrow">Experts</p>
        <h2>{{ config.experts.title }}</h2>
        <p class="body">{{ config.experts.body }}</p>
        <div class="chips">
          @for (service of config.experts.services; track service) {
            <span class="chip">{{ service }}</span>
          }
        </div>
        <div class="quotes">
          @for (t of config.experts.testimonials; track t.quote) {
            <blockquote>
              <p>“{{ t.quote }}”</p>
              <footer>{{ t.name }} · {{ t.role }}</footer>
            </blockquote>
          }
        </div>
        <div class="stats">
          @for (stat of config.experts.stats; track stat.label) {
            <div class="stat">
              <span class="value grad-text">{{ stat.value }}</span>
              <span class="label">{{ stat.label }}</span>
            </div>
          }
        </div>
      </div>

      <div class="cta-banner">
        <h2>Ready to dive in?</h2>
        <p>Launch your first 3D website today — no code, no compromise.</p>
        <div class="cta-row">
          <a class="btn primary large" href="#top" (click)="go($event, '#top')">{{ config.brand.primaryCta }} →</a>
          <a class="btn ghost large" href="#features" (click)="go($event, '#features')">{{ config.brand.secondaryCta }}</a>
        </div>
      </div>

      <footer class="footer">
        <span>{{ config.brand.name }} — {{ config.brand.tagline }}</span>
        <span>Replica built with Angular &amp; Three.js</span>
      </footer>
    </section>
  `,
  styles: [
    `
      .panel { padding: 2.6rem; }
      .body { color: #cbd5e1; line-height: 1.65; max-width: 640px; font-size: 1.08rem; }
      .chips { display: flex; gap: 0.6rem; flex-wrap: wrap; margin: 1.4rem 0; }
      .chip {
        padding: 0.45rem 0.95rem;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        color: #e2e8f0;
        font-size: 0.9rem;
        pointer-events: auto;
      }
      .quotes {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1.2rem;
        margin-top: 1.6rem;
      }
      blockquote {
        margin: 0;
        padding: 1.4rem;
        border-radius: 18px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.09);
      }
      blockquote p { color: #f1f5f9; line-height: 1.6; margin: 0 0 0.8rem; }
      blockquote footer { color: #94a3b8; font-size: 0.9rem; }
      .stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 2rem;
        margin-top: 2.2rem;
      }
      .stat { display: flex; flex-direction: column; gap: 0.35rem; }
      .value { font-size: 2.2rem; font-weight: 800; }
      .label { color: #cbd5e1; }
      .cta-banner {
        text-align: center;
        padding: 5rem 1.5rem 4rem;
      }
      .cta-banner p { color: #cbd5e1; font-size: 1.15rem; }
      .cta-row {
        display: flex;
        gap: 0.8rem;
        justify-content: center;
        flex-wrap: wrap;
        margin-top: 1.8rem;
      }
      .footer {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        flex-wrap: wrap;
        padding: 1.6rem 0.4rem 2.4rem;
        color: #64748b;
        font-size: 0.9rem;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
      }
      @media (max-width: 820px) {
        .quotes, .stats { grid-template-columns: 1fr; }
        .panel { padding: 1.6rem; }
      }
    `,
  ],
})
export class ExpertsFooterComponent {
  protected readonly config = PEACHWEB_CONFIG;
  private readonly scroll = inject(ScrollOrchestratorService);

  protected go(event: Event, target: string): void {
    event.preventDefault();
    this.scroll.scrollTo(target);
  }
}
