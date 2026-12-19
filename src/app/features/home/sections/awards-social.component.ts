import { Component } from '@angular/core';
import { PEACHWEB_CONFIG } from '../../../core/config/peachweb-site.config';

@Component({
  selector: 'app-awards-social',
  standalone: true,
  template: `
    <section class="section" id="awards">
      <div class="glass panel">
        <div class="awards">
          @for (award of config.awards; track award.label) {
            <div class="award">
              <span class="value grad-text">{{ award.value }}</span>
              <span class="label">{{ award.label }}</span>
            </div>
          }
        </div>
        <div class="marquee" aria-label="Clients">
          <div class="track">
            @for (client of clientsLoop; track $index) {
              <span>{{ client }}</span>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .panel { padding: 2.2rem; }
      .awards {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 2rem;
      }
      .award { display: flex; flex-direction: column; gap: 0.4rem; }
      .value { font-size: 2.6rem; font-weight: 800; letter-spacing: -0.03em; }
      .label { color: #cbd5e1; line-height: 1.5; }
      .marquee {
        margin-top: 2.2rem;
        overflow: hidden;
        mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
      }
      .track {
        display: flex;
        gap: 3.5rem;
        width: max-content;
        animation: slide 26s linear infinite;
        color: #e2e8f0;
        font-weight: 700;
        font-size: 1.15rem;
        white-space: nowrap;
      }
      @keyframes slide {
        to { transform: translateX(-50%); }
      }
      @media (max-width: 820px) {
        .awards { grid-template-columns: 1fr; gap: 1.4rem; }
      }
      @media (prefers-reduced-motion: reduce) {
        .track { animation: none; }
      }
    `,
  ],
})
export class AwardsSocialComponent {
  protected readonly config = PEACHWEB_CONFIG;
  protected readonly clientsLoop = [...PEACHWEB_CONFIG.clients, ...PEACHWEB_CONFIG.clients];
}
