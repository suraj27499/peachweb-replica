import { Component, inject, signal } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';
import { WebglEngineService } from '../../../core/services/webgl-engine.service';

@Component({
  selector: 'app-features-bento',
  standalone: true,
  template: `
    <section class="section" id="features">
      <p class="eyebrow">Features</p>
      <h2>Build Fast with No Code,<br />Create Bespoke with Low Code</h2>
      <div class="grid">
        @for (feature of config.features; track feature.title; let i = $index) {
          <article
            class="glass card"
            [class.active]="hovered() === i"
            (mouseenter)="hover(i)"
            (mouseleave)="hover(-1)"
          >
            <span class="icon">{{ feature.icon }}</span>
            <span class="tag">{{ feature.tag }}</span>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.body }}</p>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1.2rem;
        margin-top: 2.4rem;
      }
      .card { padding: 1.8rem; transition: transform 0.35s ease, border-color 0.35s ease; }
      .card.active {
        transform: translateY(-6px);
        border-color: rgba(236, 72, 153, 0.55);
      }
      .icon {
        font-size: 2rem;
        display: block;
        margin-bottom: 1rem;
        color: #7dd3fc;
      }
      .tag {
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #feb47b;
      }
      h3 { color: #fff; margin: 0.6rem 0; font-size: 1.3rem; letter-spacing: -0.02em; }
      p { color: #cbd5e1; line-height: 1.6; margin: 0; }
      @media (max-width: 900px) {
        .grid { grid-template-columns: 1fr; }
      }
    `,
  ],
})
export class FeaturesBentoComponent {
  protected readonly config = PEACHWEB_CONFIG;
  protected readonly hovered = signal(-1);
  private readonly engine = inject(WebglEngineService);

  protected hover(index: number): void {
    this.hovered.set(index);
    // Hovering a card morphs the crystal cluster's glow 0.6 -> 1.4.
    this.engine.setGlow(index >= 0 ? 1.4 : 0.6);
  }
}
